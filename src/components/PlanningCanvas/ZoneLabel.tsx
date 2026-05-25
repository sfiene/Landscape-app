import type { Zone, Phase } from "../../types";
import { polygonCentroid } from "../../utils/geometry";

interface ZoneLabelProps {
  zone: Zone;
  phase: Phase | undefined;
  width: number;
  height: number;
  dimmed: boolean;
}

export function ZoneLabel({ zone, phase, width, height, dimmed }: ZoneLabelProps) {
  const svgPoints = zone.polygon.map((p) => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height,
  }));
  const { x, y } = polygonCentroid(svgPoints);

  return (
    <g style={{ opacity: dimmed ? 0.15 : 1, pointerEvents: "none" }} className="transition-opacity duration-300">
      {/* Zone name */}
      <text
        x={x}
        y={y - 8}
        textAnchor="middle"
        fill="white"
        fontSize="11"
        fontWeight="600"
        style={{ textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}
      >
        {zone.name}
      </text>
      {/* Phase badge */}
      {phase && (
        <g transform={`translate(${x}, ${y + 6})`}>
          <rect
            x="-22" y="-8"
            width="44" height="14"
            rx="7"
            fill={phase.color}
            fillOpacity="0.85"
          />
          <text
            textAnchor="middle"
            y="3"
            fill="white"
            fontSize="9"
            fontWeight="700"
          >
            {phase.label}
          </text>
        </g>
      )}
      {/* Constraint warning icon */}
      {zone.constraints.length > 0 && (
        <text x={x + 28} y={y - 5} fontSize="12" fill="#eab308">⚠</text>
      )}
    </g>
  );
}
