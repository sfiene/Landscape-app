import { useRef } from "react";
import { useStore } from "../../store";
import type { Point } from "../../types";
import { distance } from "../../utils/geometry";

interface DrawingToolProps {
  width: number;
  height: number;
}

const CLOSE_THRESHOLD = 5; // percent

export function DrawingTool({ width, height }: DrawingToolProps) {
  const drawing = useStore((s) => s.drawing);
  const addDrawingPoint = useStore((s) => s.addDrawingPoint);
  const updateLastDrawingPoint = useStore((s) => s.updateLastDrawingPoint);
  const finishDrawing = useStore((s) => s.finishDrawing);
  const removeLastPoint = useStore((s) => s.removeLastPoint);
  const mousePos = useRef<Point>({ x: 0, y: 0 });

  if (!drawing.active) return null;

  function svgPoint(e: React.MouseEvent<SVGElement>): Point {
    const rect = (e.currentTarget as SVGElement).closest("svg")!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  }

  function handleMouseMove(e: React.MouseEvent<SVGRectElement>) {
    const pt = svgPoint(e);
    mousePos.current = pt;
    if (drawing.points.length > 0) {
      updateLastDrawingPoint(pt);
    }
  }

  function handleClick(e: React.MouseEvent<SVGRectElement>) {
    e.stopPropagation();
    const pt = svgPoint(e);
    const pts = drawing.points;

    if (pts.length >= 3 && distance(pt, pts[0]) < CLOSE_THRESHOLD) {
      finishDrawing();
      return;
    }

    addDrawingPoint(pt);
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    removeLastPoint();
  }

  const pts = drawing.points;

  // Convert percent coords to SVG pixel coords for this viewBox
  function toSvg(p: Point) {
    return { x: (p.x / 100) * width, y: (p.y / 100) * height };
  }

  const svgPts = pts.map(toSvg);
  const polylineStr = svgPts.map((p) => `${p.x},${p.y}`).join(" ");
  const firstPt = svgPts[0];
  const isCloseable = pts.length >= 3;

  return (
    <g>
      {/* Invisible hit area */}
      <rect
        x="0" y="0" width={width} height={height}
        fill="transparent"
        style={{ cursor: "crosshair" }}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      />

      {/* Drawn lines */}
      {svgPts.length >= 2 && (
        <polyline
          points={polylineStr}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeDasharray="6 3"
          pointerEvents="none"
        />
      )}

      {/* Preview polygon fill */}
      {svgPts.length >= 3 && (
        <polygon
          points={polylineStr}
          fill="rgba(16,185,129,0.15)"
          stroke="none"
          pointerEvents="none"
        />
      )}

      {/* Placed points */}
      {svgPts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === 0 && isCloseable ? 7 : 4}
          fill={i === 0 && isCloseable ? "#10b981" : "white"}
          stroke={i === 0 && isCloseable ? "white" : "#10b981"}
          strokeWidth="2"
          pointerEvents="none"
        />
      ))}

      {/* Hint text */}
      {firstPt && (
        <text
          x={firstPt.x + 10}
          y={firstPt.y - 10}
          fill="#10b981"
          fontSize="11"
          pointerEvents="none"
        >
          {isCloseable ? "Click start to close" : `${pts.length} pts · right-click to undo`}
        </text>
      )}

      {/* Escape hint */}
      <text x="8" y={height - 8} fill="rgba(148,163,184,0.7)" fontSize="10" pointerEvents="none">
        Press Esc to cancel · Right-click to remove last point
      </text>
    </g>
  );
}
