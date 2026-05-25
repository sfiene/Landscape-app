import { useState } from "react";
import { useStore } from "../../store";
import type { ConstraintType } from "../../types";

const CONSTRAINT_COLORS: Record<ConstraintType, string> = {
  gas_line: "#eab308",
  easement: "#f97316",
  setback: "#6366f1",
  drainage: "#22d3ee",
  other: "#94a3b8",
};

const CONSTRAINT_LABELS: Record<ConstraintType, string> = {
  gas_line: "Gas Line",
  easement: "Easement",
  setback: "Setback",
  drainage: "Drainage",
  other: "Other",
};

export function ConstraintList() {
  const constraints = useStore((s) => s.constraints);
  const addConstraint = useStore((s) => s.addConstraint);
  const updateConstraint = useStore((s) => s.updateConstraint);
  const deleteConstraint = useStore((s) => s.deleteConstraint);
  const selectedConstraintId = useStore((s) => s.selectedConstraintId);
  const setSelectedConstraintId = useStore((s) => s.setSelectedConstraintId);
  const [showAdd, setShowAdd] = useState(false);

  function handleAdd(type: ConstraintType) {
    addConstraint({
      type,
      label: CONSTRAINT_LABELS[type],
      path: [
        { x: 10, y: 50 },
        { x: 90, y: 50 },
      ],
      color: CONSTRAINT_COLORS[type],
      warning: `This zone overlaps a ${CONSTRAINT_LABELS[type].toLowerCase()}. Review placement.`,
    });
    setShowAdd(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Constraints</h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-xs text-emerald-400 hover:text-emerald-300"
        >
          {showAdd ? "Cancel" : "+ Add"}
        </button>
      </div>

      {showAdd && (
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(CONSTRAINT_LABELS) as ConstraintType[]).map((type) => (
            <button
              key={type}
              onClick={() => handleAdd(type)}
              className="text-xs px-2 py-1.5 rounded border transition-colors text-left"
              style={{
                borderColor: CONSTRAINT_COLORS[type] + "66",
                color: CONSTRAINT_COLORS[type],
                background: CONSTRAINT_COLORS[type] + "11",
              }}
            >
              {CONSTRAINT_LABELS[type]}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {constraints.map((c) => (
          <div
            key={c.id}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              selectedConstraintId === c.id
                ? "bg-slate-600 border-slate-500"
                : "bg-slate-700/50 border-slate-700 hover:border-slate-600"
            }`}
            onClick={() => setSelectedConstraintId(c.id === selectedConstraintId ? null : c.id)}
            role="button"
            tabIndex={0}
            aria-label={`Constraint: ${c.label}`}
            onKeyDown={(e) => e.key === "Enter" && setSelectedConstraintId(c.id)}
          >
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                <span className="text-sm text-slate-200">{c.label}</span>
                <span className="text-xs text-slate-500">{CONSTRAINT_LABELS[c.type]}</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteConstraint(c.id); }}
                className="text-slate-600 hover:text-red-400 text-xs"
                aria-label={`Delete ${c.label}`}
              >✕</button>
            </div>
            {selectedConstraintId === c.id && (
              <div className="mt-2 space-y-2" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  value={c.label}
                  onChange={(e) => updateConstraint(c.id, { label: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="Label"
                />
                <input
                  type="text"
                  value={c.warning}
                  onChange={(e) => updateConstraint(c.id, { warning: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="Warning message"
                />
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-500">Color</label>
                  <input
                    type="color"
                    value={c.color}
                    onChange={(e) => updateConstraint(c.id, { color: e.target.value })}
                    className="w-8 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
        {constraints.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-4">No constraints added</p>
        )}
      </div>
    </div>
  );
}
