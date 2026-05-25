import { useState } from "react";
import { useStore } from "../../store";

export function ZoneDetail() {
  const selectedZoneId = useStore((s) => s.selectedZoneId);
  const zones = useStore((s) => s.zones);
  const phases = useStore((s) => s.phases);
  const constraints = useStore((s) => s.constraints);
  const updateZone = useStore((s) => s.updateZone);
  const deleteZone = useStore((s) => s.deleteZone);
  const setSelectedZoneId = useStore((s) => s.setSelectedZoneId);
  const [newItem, setNewItem] = useState("");

  const zone = zones.find((z) => z.id === selectedZoneId);

  if (!selectedZoneId) {
    return (
      <div className="text-sm text-slate-500 py-4 text-center">
        Click a zone on the canvas to edit it
      </div>
    );
  }

  if (!zone) return null;

  const phase = phases.find((p) => p.id === zone.phase);
  const zoneConstraints = constraints.filter((c) => zone.constraints.includes(c.id));

  function addItem() {
    if (!newItem.trim() || !zone) return;
    updateZone(zone.id, { items: [...zone.items, newItem.trim()] });
    setNewItem("");
  }

  function removeItem(idx: number) {
    if (!zone) return;
    updateZone(zone.id, { items: zone.items.filter((_, i) => i !== idx) });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Zone Detail</h3>
        <button onClick={() => setSelectedZoneId(null)} className="text-slate-500 hover:text-slate-300 text-xs">
          ✕ Close
        </button>
      </div>

      {/* Name */}
      <div>
        <label className="text-xs text-slate-400 mb-1 block">Name</label>
        <input
          type="text"
          value={zone.name}
          onChange={(e) => updateZone(zone.id, { name: e.target.value })}
          className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Phase */}
      <div>
        <label className="text-xs text-slate-400 mb-1 block">Phase</label>
        <select
          value={zone.phase}
          onChange={(e) => {
            const phaseId = Number(e.target.value);
            const phaseColor = phases.find((p) => p.id === phaseId)?.color ?? zone.color;
            updateZone(zone.id, { phase: phaseId, color: phaseColor });
          }}
          className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500"
        >
          {phases.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Color */}
      <div className="flex items-center gap-3">
        <label className="text-xs text-slate-400">Zone color</label>
        <input
          type="color"
          value={zone.color}
          onChange={(e) => updateZone(zone.id, { color: e.target.value })}
          className="w-8 h-7 rounded border-0 bg-transparent cursor-pointer"
        />
        {phase && (
          <button
            onClick={() => updateZone(zone.id, { color: phase.color })}
            className="text-xs text-slate-500 hover:text-slate-300"
          >
            Reset to phase color
          </button>
        )}
      </div>

      {/* Tasks / Items */}
      <div>
        <label className="text-xs text-slate-400 mb-2 block">Tasks & Plants</label>
        <div className="space-y-1 mb-2">
          {zone.items.map((item, i) => (
            <div key={i} className="flex items-center gap-2 group">
              <span className="text-xs text-slate-300 flex-1">• {item}</span>
              <button
                onClick={() => removeItem(i)}
                className="text-slate-600 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            placeholder="Add task or plant..."
            className="flex-1 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
          />
          <button onClick={addItem} className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 rounded text-xs text-white">
            Add
          </button>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="text-xs text-slate-400 mb-1 block">Notes</label>
        <textarea
          value={zone.notes}
          onChange={(e) => updateZone(zone.id, { notes: e.target.value })}
          rows={3}
          placeholder="Zone notes..."
          className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500 resize-none"
        />
      </div>

      {/* Constraint warnings */}
      {zoneConstraints.length > 0 && (
        <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3 space-y-1">
          <div className="text-xs font-semibold text-yellow-400 flex items-center gap-1">
            <span>⚠</span> Constraint Warnings
          </div>
          {zoneConstraints.map((c) => (
            <div key={c.id} className="text-xs text-yellow-300">
              {c.label}: {c.warning}
            </div>
          ))}
        </div>
      )}

      {/* Delete */}
      <button
        onClick={() => deleteZone(zone.id)}
        className="w-full py-1.5 text-xs text-red-400 hover:text-red-300 border border-red-900/50 hover:border-red-700/50 rounded transition-colors"
      >
        Delete zone
      </button>
    </div>
  );
}
