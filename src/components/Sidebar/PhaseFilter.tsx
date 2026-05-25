import { useStore } from "../../store";
import type { Phase, Zone } from "../../types";

export function PhaseFilter() {
  const phases = useStore((s) => s.phases);
  const zones = useStore((s) => s.zones);
  const activePhaseFilter = useStore((s) => s.activePhaseFilter);
  const setActivePhaseFilter = useStore((s) => s.setActivePhaseFilter);
  const addPhase = useStore((s) => s.addPhase);
  const updatePhase = useStore((s) => s.updatePhase);
  const deletePhase = useStore((s) => s.deletePhase);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Phases</h3>
        <button
          onClick={() => addPhase({ label: `Phase ${phases.length + 1}`, color: "#8b5cf6", description: "" })}
          className="text-xs text-emerald-400 hover:text-emerald-300"
        >
          + Add
        </button>
      </div>

      {/* All filter */}
      <button
        onClick={() => setActivePhaseFilter(null)}
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
          activePhaseFilter === null
            ? "bg-slate-600 text-white"
            : "text-slate-400 hover:bg-slate-700/50"
        }`}
      >
        All phases ({zones.length} zones)
      </button>

      {phases.map((phase) => {
        const count = zones.filter((z) => z.phase === phase.id).length;
        const isActive = activePhaseFilter === phase.id;
        return (
          <div key={phase.id} className="space-y-1">
            <button
              onClick={() => setActivePhaseFilter(isActive ? null : phase.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                isActive ? "bg-slate-600 text-white" : "text-slate-300 hover:bg-slate-700/50"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: phase.color }}
              />
              <span className="flex-1 truncate">{phase.label}</span>
              <span className="text-xs text-slate-500">{count}</span>
            </button>
            {isActive && (
              <div className="pl-3 space-y-1">
                <input
                  type="text"
                  value={phase.label}
                  onChange={(e) => updatePhase(phase.id, { label: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="Phase name"
                />
                <input
                  type="text"
                  value={phase.description}
                  onChange={(e) => updatePhase(phase.id, { description: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="Description"
                />
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-500">Color</label>
                  <input
                    type="color"
                    value={phase.color}
                    onChange={(e) => updatePhase(phase.id, { color: e.target.value })}
                    className="w-8 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                  {phases.length > 1 && (
                    <button
                      onClick={() => deletePhase(phase.id)}
                      className="ml-auto text-xs text-red-400 hover:text-red-300"
                    >
                      Delete phase
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Phase timeline */}
      <PhaseSummaryBar phases={phases} zones={zones} activePhaseFilter={activePhaseFilter} />
    </div>
  );
}

function PhaseSummaryBar({ phases, zones, activePhaseFilter }: {
  phases: Phase[];
  zones: Zone[];
  activePhaseFilter: number | null;
}) {
  const totalZones = Math.max(zones.length, 1);
  return (
    <div className="mt-2">
      <div className="flex h-3 rounded-full overflow-hidden gap-px">
        {phases.map((phase) => {
          const count = zones.filter((z) => z.phase === phase.id).length;
          const width = (count / totalZones) * 100;
          if (width === 0) return null;
          return (
            <div
              key={phase.id}
              style={{ width: `${width}%`, backgroundColor: phase.color }}
              className={`transition-opacity ${activePhaseFilter && activePhaseFilter !== phase.id ? "opacity-30" : ""}`}
              title={`${phase.label}: ${count} zones`}
            />
          );
        })}
      </div>
    </div>
  );
}
