import { useStore } from "../../store";
import { pointsToSvgPath } from "../../utils/geometry";

const STRUCTURE_COLORS: Record<string, string> = {
  house: "#64748b",
  garage: "#475569",
  patio: "#94a3b8",
  shed: "#78716c",
  sunroom: "#a8a29e",
  other: "#6b7280",
};

export function PlotPlanPreview() {
  const lotConfig = useStore((s) => s.lotConfig);
  const structures = useStore((s) => s.structures);

  const aspect = lotConfig.width / Math.max(lotConfig.height, 1);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Preview</h3>
      <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700">
        <svg
          viewBox={`0 0 100 ${(100 / aspect).toFixed(1)}`}
          className="w-full"
          style={{ maxHeight: 260 }}
          aria-label="Plot plan preview"
        >
          {/* Lot boundary */}
          <rect
            x="0" y="0"
            width="100"
            height={(100 / aspect).toFixed(1)}
            fill="#1a2535"
            stroke="#334155"
            strokeWidth="0.5"
          />

          {/* North arrow */}
          <g transform={`rotate(${lotConfig.orientation}, 95, 5)`}>
            <text x="95" y="6" fill="#94a3b8" fontSize="4" textAnchor="middle">N</text>
            <line x1="95" y1="7" x2="95" y2="12" stroke="#94a3b8" strokeWidth="0.5" />
          </g>

          {/* Structures */}
          {structures.map((structure) => (
            <g key={structure.id}>
              <path
                d={pointsToSvgPath(structure.polygon.map((p) => ({ x: p.x, y: p.y * (100 / aspect) / 100 })))}
                fill={STRUCTURE_COLORS[structure.type] ?? STRUCTURE_COLORS.other}
                stroke="#94a3b8"
                strokeWidth="0.3"
              />
              <text
                x={structure.polygon.reduce((s, p) => s + p.x, 0) / structure.polygon.length}
                y={structure.polygon.reduce((s, p) => s + p.y, 0) / structure.polygon.length * (100 / aspect) / 100}
                fill="white"
                fontSize="3"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {structure.label}
              </text>
            </g>
          ))}

          {/* Dimension labels */}
          <text x="50" y={(100 / aspect + 0).toFixed(1)} fill="#64748b" fontSize="3" textAnchor="middle">
            {lotConfig.width} ft
          </text>
          <text x="1" y={(50 / aspect).toFixed(1)} fill="#64748b" fontSize="3" textAnchor="start">
            {lotConfig.height} ft
          </text>
        </svg>
      </div>
    </div>
  );
}
