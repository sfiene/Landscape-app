import { useStore } from "../../store";
import { pointsToSvgPath, polygonCentroid } from "../../utils/geometry";

interface StructureLayerProps {
  width: number;
  height: number;
}

const FILL_COLORS: Record<string, string> = {
  house: "rgba(71,85,105,0.85)",
  garage: "rgba(55,65,81,0.85)",
  patio: "rgba(148,163,184,0.4)",
  shed: "rgba(120,113,108,0.85)",
  sunroom: "rgba(168,162,158,0.5)",
  other: "rgba(107,114,128,0.7)",
};

export function StructureLayer({ width, height }: StructureLayerProps) {
  const structures = useStore((s) => s.structures);

  return (
    <g aria-label="Structures layer">
      {structures.map((structure) => {
        const svgPoints = structure.polygon.map((p) => ({
          x: (p.x / 100) * width,
          y: (p.y / 100) * height,
        }));
        const centroid = polygonCentroid(svgPoints);
        const fill = FILL_COLORS[structure.type] ?? FILL_COLORS.other;

        return (
          <g key={structure.id} aria-label={structure.label}>
            <path
              d={pointsToSvgPath(svgPoints)}
              fill={fill}
              stroke="#94a3b8"
              strokeWidth="1.5"
            />
            <text
              x={centroid.x}
              y={centroid.y}
              fill="white"
              fontSize="11"
              fontWeight="500"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {structure.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
