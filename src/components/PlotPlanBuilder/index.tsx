import { useStore } from "../../store";
import { LotDimensionsForm } from "./LotDimensionsForm";
import { StructurePlacer } from "./StructurePlacer";
import { PlotPlanPreview } from "./PlotPlanPreview";

export function PlotPlanBuilder() {
  const setInputMode = useStore((s) => s.setInputMode);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-4 border-b border-slate-700">
        <button
          onClick={() => setInputMode(null)}
          className="text-slate-400 hover:text-white transition-colors"
          aria-label="Back to mode selection"
        >
          ← Back
        </button>
        <h2 className="text-lg font-semibold text-white">Draw Plot Plan</h2>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 border-r border-slate-700 overflow-y-auto p-4 space-y-6">
          <LotDimensionsForm />
          <StructurePlacer />
          <PlotPlanPreview />
          <ConfirmButton />
        </div>
        <div className="flex-1 flex items-center justify-center bg-slate-900">
          <PlotPlanPreviewFull />
        </div>
      </div>
    </div>
  );
}

function ConfirmButton() {
  const startPlanning = useStore((s) => s.startPlanning);

  return (
    <button
      onClick={startPlanning}
      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
    >
      Start Planning →
    </button>
  );
}

function PlotPlanPreviewFull() {
  const lotConfig = useStore((s) => s.lotConfig);
  const structures = useStore((s) => s.structures);
  const aspect = lotConfig.width / Math.max(lotConfig.height, 1);

  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <svg
        viewBox={`0 0 100 ${(100 / aspect).toFixed(1)}`}
        className="max-w-full max-h-full border border-slate-600 rounded-lg"
        style={{ background: "#1a2535" }}
        aria-label="Full plot plan preview"
      >
        <rect x="0" y="0" width="100" height={(100 / aspect).toFixed(1)} fill="#1e2d3d" stroke="#334155" strokeWidth="0.4" />
        {structures.map((s) => (
          <rect
            key={s.id}
            x={Math.min(...s.polygon.map((p) => p.x))}
            y={Math.min(...s.polygon.map((p) => p.y)) * (100 / aspect) / 100}
            width={Math.max(...s.polygon.map((p) => p.x)) - Math.min(...s.polygon.map((p) => p.x))}
            height={(Math.max(...s.polygon.map((p) => p.y)) - Math.min(...s.polygon.map((p) => p.y))) * (100 / aspect) / 100}
            fill="#475569"
            stroke="#94a3b8"
            strokeWidth="0.3"
          />
        ))}
      </svg>
    </div>
  );
}
