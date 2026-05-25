import { useRef, useCallback, useEffect } from "react";
import { useStore } from "../../store";
import { BaseLayer } from "./BaseLayer";
import { StructureLayer } from "./StructureLayer";
import { ConstraintLayer } from "./ConstraintLayer";
import { ZoneLayer } from "./ZoneLayer";
import { PlantLayer } from "./PlantLayer";
import { LabelLayer } from "./LabelLayer";
import { DrawingTool } from "./DrawingTool";
import type { Point } from "../../types";

const CANVAS_W = 1200;
const CANVAS_H = 800;

interface PlanningCanvasProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

export function PlanningCanvas({ svgRef }: PlanningCanvasProps) {
  const layerVisibility = useStore((s) => s.layerVisibility);
  const canvasTransform = useStore((s) => s.canvasTransform);
  const setCanvasTransform = useStore((s) => s.setCanvasTransform);
  const drawing = useStore((s) => s.drawing);
  const cancelDrawing = useStore((s) => s.cancelDrawing);
  const selectedPlantId = useStore((s) => s.selectedPlantId);
  const addPlantMarker = useStore((s) => s.addPlantMarker);

  const isPanning = useRef(false);
  const lastPan = useRef<Point>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const internalSvgRef = useRef<SVGSVGElement>(null);
  const activeSvgRef = svgRef ?? internalSvgRef;

  // Keyboard: Escape cancels drawing
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && drawing.active) cancelDrawing();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawing.active, cancelDrawing]);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(8, Math.max(0.2, canvasTransform.scale * delta));
    setCanvasTransform({ scale: newScale });
  }, [canvasTransform.scale, setCanvasTransform]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (drawing.active) return;
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      isPanning.current = true;
      lastPan.current = { x: e.clientX, y: e.clientY };
      e.preventDefault();
    }
  }, [drawing.active]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning.current) return;
    const dx = e.clientX - lastPan.current.x;
    const dy = e.clientY - lastPan.current.y;
    lastPan.current = { x: e.clientX, y: e.clientY };
    setCanvasTransform({
      translateX: canvasTransform.translateX + dx,
      translateY: canvasTransform.translateY + dy,
    });
  }, [canvasTransform, setCanvasTransform]);

  const onMouseUp = useCallback(() => { isPanning.current = false; }, []);

  // Touch pan/zoom
  const lastTouches = useRef<React.Touch[]>([]);

  function onTouchStart(e: React.TouchEvent) {
    if (drawing.active) return;
    lastTouches.current = Array.from(e.touches);
  }

  function onTouchMove(e: React.TouchEvent) {
    if (drawing.active) return;
    const touches = Array.from(e.touches);
    if (touches.length === 1 && lastTouches.current.length === 1) {
      const dx = touches[0].clientX - lastTouches.current[0].clientX;
      const dy = touches[0].clientY - lastTouches.current[0].clientY;
      setCanvasTransform({
        translateX: canvasTransform.translateX + dx,
        translateY: canvasTransform.translateY + dy,
      });
    } else if (touches.length === 2 && lastTouches.current.length === 2) {
      const prevDist = Math.hypot(
        lastTouches.current[0].clientX - lastTouches.current[1].clientX,
        lastTouches.current[0].clientY - lastTouches.current[1].clientY,
      );
      const newDist = Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY,
      );
      const delta = newDist / Math.max(prevDist, 1);
      const newScale = Math.min(8, Math.max(0.2, canvasTransform.scale * delta));
      setCanvasTransform({ scale: newScale });
    }
    lastTouches.current = touches;
  }

  function handleCanvasClick(e: React.MouseEvent<SVGSVGElement>) {
    if (drawing.active || !selectedPlantId) return;
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const position: Point = {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
    addPlantMarker({ plantId: selectedPlantId, position });
  }

  const { scale, translateX, translateY } = canvasTransform;
  const cursorClass = drawing.active
    ? "drawing-cursor"
    : selectedPlantId
    ? "cursor-cell"
    : "canvas-pan-cursor";

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-hidden relative bg-slate-900"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
    >
      <svg
        ref={activeSvgRef}
        className={`w-full h-full ${cursorClass}`}
        style={{ touchAction: "none" }}
        viewBox={`${-translateX / scale} ${-translateY / scale} ${CANVAS_W / scale} ${CANVAS_H / scale}`}
        aria-label="Landscape planning canvas"
        role="application"
        onClick={handleCanvasClick}
        onWheel={onWheel}
      >
        {layerVisibility.base && <BaseLayer width={CANVAS_W} height={CANVAS_H} />}
        {layerVisibility.structures && <StructureLayer width={CANVAS_W} height={CANVAS_H} />}
        {layerVisibility.constraints && <ConstraintLayer width={CANVAS_W} height={CANVAS_H} />}
        {layerVisibility.zones && <ZoneLayer width={CANVAS_W} height={CANVAS_H} />}
        {layerVisibility.plants && <PlantLayer width={CANVAS_W} height={CANVAS_H} />}
        {layerVisibility.labels && <LabelLayer width={CANVAS_W} height={CANVAS_H} />}
        <DrawingTool width={CANVAS_W} height={CANVAS_H} />
      </svg>

      <CanvasControls />
    </div>
  );
}

function CanvasControls() {
  const setCanvasTransform = useStore((s) => s.setCanvasTransform);
  const scale = useStore((s) => s.canvasTransform.scale);
  const drawing = useStore((s) => s.drawing);
  const startDrawing = useStore((s) => s.startDrawing);
  const cancelDrawing = useStore((s) => s.cancelDrawing);
  const finishDrawing = useStore((s) => s.finishDrawing);
  const selectedPlantId = useStore((s) => s.selectedPlantId);
  const setSelectedPlantId = useStore((s) => s.setSelectedPlantId);
  const drawingPoints = drawing.points;

  return (
    <div className="absolute bottom-4 right-4 flex flex-col gap-2">
      {/* Plant placement mode indicator */}
      {selectedPlantId && !drawing.active && (
        <div className="bg-emerald-900/90 border border-emerald-600 rounded-lg px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <span>Click to place plant</span>
          <button onClick={() => setSelectedPlantId(null)} className="text-emerald-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Drawing controls */}
      {drawing.active ? (
        <div className="flex gap-2">
          {drawingPoints.length >= 3 && (
            <button
              onClick={finishDrawing}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded-lg font-medium"
            >
              Close Zone
            </button>
          )}
          <button
            onClick={cancelDrawing}
            className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => startDrawing("zone")}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded-lg font-medium flex items-center gap-2"
        >
          <span>✏</span> Draw Zone
        </button>
      )}

      {/* Zoom controls */}
      <div className="flex gap-1">
        <button
          onClick={() => setCanvasTransform({ scale: Math.min(8, scale * 1.25) })}
          className="w-8 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded flex items-center justify-center text-lg"
          aria-label="Zoom in"
        >+</button>
        <button
          onClick={() => setCanvasTransform({ scale: 1, translateX: 0, translateY: 0 })}
          className="px-2 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
          aria-label="Reset zoom"
        >{Math.round(scale * 100)}%</button>
        <button
          onClick={() => setCanvasTransform({ scale: Math.max(0.2, scale * 0.8) })}
          className="w-8 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded flex items-center justify-center text-lg"
          aria-label="Zoom out"
        >−</button>
      </div>
    </div>
  );
}
