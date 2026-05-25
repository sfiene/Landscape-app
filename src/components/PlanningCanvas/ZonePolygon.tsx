import type { Zone } from "../../types";
import { pointsToSvgPath } from "../../utils/geometry";

interface ZonePolygonProps {
  zone: Zone;
  width: number;
  height: number;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
}

export function ZonePolygon({ zone, width, height, selected, dimmed, onSelect }: ZonePolygonProps) {
  const svgPoints = zone.polygon.map((p) => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height,
  }));

  const hasConstraintWarning = zone.constraints.length > 0;

  return (
    <g
      onClick={onSelect}
      style={{ cursor: "pointer", opacity: dimmed ? 0.15 : 1 }}
      className="transition-opacity duration-300"
      aria-label={`Zone: ${zone.name}, Phase ${zone.phase}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
    >
      <path
        d={pointsToSvgPath(svgPoints)}
        fill={zone.color}
        fillOpacity={selected ? 0.45 : 0.3}
        stroke={hasConstraintWarning ? "#eab308" : zone.color}
        strokeWidth={selected ? 2.5 : hasConstraintWarning ? 2 : 1.5}
        strokeDasharray={hasConstraintWarning ? "5 3" : undefined}
      />
    </g>
  );
}
