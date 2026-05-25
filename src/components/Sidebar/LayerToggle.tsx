import { useStore } from "../../store";
import type { LayerVisibility } from "../../types";

const LAYERS: { key: keyof LayerVisibility; label: string; icon: string }[] = [
  { key: "base", label: "Base layer", icon: "◻" },
  { key: "structures", label: "Structures", icon: "⬛" },
  { key: "constraints", label: "Constraints", icon: "⚠" },
  { key: "zones", label: "Zones", icon: "⬡" },
  { key: "plants", label: "Plants", icon: "🌿" },
  { key: "labels", label: "Labels", icon: "🏷" },
];

export function LayerToggle() {
  const layerVisibility = useStore((s) => s.layerVisibility);
  const setLayerVisibility = useStore((s) => s.setLayerVisibility);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Layers</h3>
      {LAYERS.map(({ key, label, icon }) => (
        <label key={key} className="flex items-center gap-3 cursor-pointer group">
          <button
            role="switch"
            aria-checked={layerVisibility[key]}
            onClick={() => setLayerVisibility({ [key]: !layerVisibility[key] })}
            className={`w-9 h-5 rounded-full transition-colors relative ${
              layerVisibility[key] ? "bg-emerald-600" : "bg-slate-600"
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                layerVisibility[key] ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </button>
          <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
            <span className="mr-1.5">{icon}</span>{label}
          </span>
        </label>
      ))}
    </div>
  );
}
