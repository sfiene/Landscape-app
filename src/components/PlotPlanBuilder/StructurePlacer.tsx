import { useStore } from "../../store";
import type { StructureType } from "../../types";

const STRUCTURE_PRESETS: { type: StructureType; label: string; defaultPoly: [number, number, number, number] }[] = [
  { type: "house", label: "House", defaultPoly: [20, 20, 60, 40] },
  { type: "garage", label: "Garage", defaultPoly: [62, 20, 78, 35] },
  { type: "patio", label: "Patio", defaultPoly: [20, 42, 40, 55] },
  { type: "shed", label: "Shed", defaultPoly: [75, 50, 85, 60] },
  { type: "sunroom", label: "Sunroom", defaultPoly: [42, 42, 58, 55] },
];

export function StructurePlacer() {
  const structures = useStore((s) => s.structures);
  const addStructure = useStore((s) => s.addStructure);
  const updateStructure = useStore((s) => s.updateStructure);
  const deleteStructure = useStore((s) => s.deleteStructure);

  function addPreset(preset: typeof STRUCTURE_PRESETS[number]) {
    const [x1, y1, x2, y2] = preset.defaultPoly;
    addStructure({
      label: preset.label,
      type: preset.type,
      existing: true,
      polygon: [
        { x: x1, y: y1 },
        { x: x2, y: y1 },
        { x: x2, y: y2 },
        { x: x1, y: y2 },
      ],
    });
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Structures</h3>

      <div className="flex flex-wrap gap-2">
        {STRUCTURE_PRESETS.map((preset) => (
          <button
            key={preset.type}
            onClick={() => addPreset(preset)}
            className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded text-slate-300 transition-colors"
          >
            + {preset.label}
          </button>
        ))}
      </div>

      {structures.length > 0 && (
        <div className="space-y-2">
          {structures.map((s) => (
            <div key={s.id} className="flex items-center gap-2 bg-slate-700/50 rounded p-2">
              <span className="text-xs text-slate-300 flex-1 truncate">{s.label}</span>
              <input
                type="text"
                value={s.label}
                onChange={(e) => updateStructure(s.id, { label: e.target.value })}
                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white w-28 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => deleteStructure(s.id)}
                className="text-slate-500 hover:text-red-400 text-xs"
                aria-label={`Delete ${s.label}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
