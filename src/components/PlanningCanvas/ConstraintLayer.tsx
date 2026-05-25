import { useStore } from "../../store";
import { pointsToSvgPath, pointsToPolylinePoints } from "../../utils/geometry";
import type { Constraint } from "../../types";

interface ConstraintLayerProps {
  width: number;
  height: number;
}

export function ConstraintLayer({ width, height }: ConstraintLayerProps) {
  const constraints = useStore((s) => s.constraints);
  const selectedConstraintId = useStore((s) => s.selectedConstraintId);
  const setSelectedConstraintId = useStore((s) => s.setSelectedConstraintId);

  return (
    <g aria-label="Constraints layer">
      <defs>
        <pattern id="hatch-pattern" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(234,179,8,0.4)" strokeWidth="2" />
        </pattern>
      </defs>
      {constraints.map((c) => (
        <ConstraintOverlay
          key={c.id}
          constraint={c}
          width={width}
          height={height}
          selected={c.id === selectedConstraintId}
          onSelect={() => setSelectedConstraintId(c.id === selectedConstraintId ? null : c.id)}
        />
      ))}
    </g>
  );
}

interface ConstraintOverlayProps {
  constraint: Constraint;
  width: number;
  height: number;
  selected: boolean;
  onSelect: () => void;
}

function ConstraintOverlay({ constraint, width, height, selected, onSelect }: ConstraintOverlayProps) {
  const svgPoints = constraint.path.map((p) => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height,
  }));

  const isArea = constraint.type === "easement" || constraint.type === "setback";
  const isLine = constraint.type === "gas_line" || constraint.type === "drainage";

  return (
    <g
      onClick={onSelect}
      style={{ cursor: "pointer" }}
      aria-label={`Constraint: ${constraint.label}`}
    >
      {isArea && svgPoints.length >= 3 && (
        <>
          <path
            d={pointsToSvgPath(svgPoints)}
            fill="url(#hatch-pattern)"
            stroke={constraint.color}
            strokeWidth={selected ? 2 : 1}
            strokeDasharray={constraint.type === "setback" ? "4 3" : undefined}
            opacity="0.8"
          />
        </>
      )}
      {isLine && svgPoints.length >= 2 && (
        <polyline
          points={pointsToPolylinePoints(svgPoints)}
          fill="none"
          stroke={constraint.color}
          strokeWidth={selected ? 3 : 2}
          strokeDasharray="8 4"
          opacity="0.9"
        />
      )}
      {/* Label along path */}
      {svgPoints.length >= 2 && (
        <text
          x={svgPoints[0].x + 6}
          y={svgPoints[0].y - 4}
          fill={constraint.color}
          fontSize="10"
          fontWeight="600"
        >
          ⚠ {constraint.label}
        </text>
      )}
    </g>
  );
}
