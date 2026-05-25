import { useStore } from "../../store";
import type { Zone } from "../../types";
import { PhaseFilter } from "./PhaseFilter";
import { LayerToggle } from "./LayerToggle";
import { ZoneDetail } from "./ZoneDetail";
import { PlantPalette } from "./PlantPalette";
import { ConstraintList } from "./ConstraintList";
import type { UIState } from "../../types";

const TABS: { id: UIState["sidebarTab"]; label: string }[] = [
  { id: "zones", label: "Zones" },
  { id: "phases", label: "Phases" },
  { id: "plants", label: "Plants" },
  { id: "constraints", label: "Constraints" },
  { id: "layers", label: "Layers" },
];

export function Sidebar() {
  const sidebarTab = useStore((s) => s.sidebarTab);
  const setSidebarTab = useStore((s) => s.setSidebarTab);
  const zones = useStore((s) => s.zones);

  return (
    <aside className="w-72 flex flex-col border-l border-slate-700 bg-slate-800 overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-slate-700 overflow-x-auto shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSidebarTab(tab.id)}
            className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              sidebarTab === tab.id
                ? "text-emerald-400 border-b-2 border-emerald-500"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {sidebarTab === "zones" && (
          <div className="space-y-4">
            <ZoneList zones={zones} />
            <ZoneDetail />
          </div>
        )}
        {sidebarTab === "phases" && <PhaseFilter />}
        {sidebarTab === "plants" && <PlantPalette />}
        {sidebarTab === "constraints" && <ConstraintList />}
        {sidebarTab === "layers" && <LayerToggle />}
      </div>
    </aside>
  );
}

function ZoneList({ zones }: { zones: Zone[] }) {
  const selectedZoneId = useStore((s) => s.selectedZoneId);
  const setSelectedZoneId = useStore((s) => s.setSelectedZoneId);
  const phases = useStore((s) => s.phases);
  const startDrawing = useStore((s) => s.startDrawing);

  if (zones.length === 0) {
    return (
      <div className="text-center py-6 space-y-3">
        <p className="text-sm text-slate-500">No zones yet</p>
        <button
          onClick={() => startDrawing("zone")}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-sm rounded-lg"
        >
          Draw First Zone
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {zones.map((zone) => {
        const phase = phases.find((p) => p.id === zone.phase);
        return (
          <button
            key={zone.id}
            onClick={() => setSelectedZoneId(zone.id === selectedZoneId ? null : zone.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
              selectedZoneId === zone.id
                ? "bg-slate-600 text-white"
                : "text-slate-300 hover:bg-slate-700/50"
            }`}
            aria-pressed={selectedZoneId === zone.id}
          >
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: zone.color }}
            />
            <span className="flex-1 truncate">{zone.name}</span>
            {phase && (
              <span className="text-xs text-slate-500 shrink-0">{phase.label}</span>
            )}
            {zone.constraints.length > 0 && <span className="text-yellow-400 text-xs">⚠</span>}
          </button>
        );
      })}
    </div>
  );
}
