import type { PlantMarker as PlantMarkerType, Plant } from "../../types";

interface PlantMarkerProps {
  marker: PlantMarkerType;
  plant: Plant | undefined;
  width: number;
  height: number;
  onRemove: () => void;
}

const ROOT_DEPTH_COLORS: Record<string, string> = {
  shallow: "#86efac",
  moderate: "#fdba74",
  deep: "#93c5fd",
};

export function PlantMarker({ marker, plant, width, height, onRemove }: PlantMarkerProps) {
  if (!plant) return null;

  const cx = (marker.position.x / 100) * width;
  const cy = (marker.position.y / 100) * height;
  const color = ROOT_DEPTH_COLORS[plant.rootDepth] ?? "#94a3b8";

  return (
    <g
      transform={`translate(${cx}, ${cy})`}
      role="button"
      aria-label={`Plant: ${plant.commonName}`}
      style={{ cursor: "pointer" }}
      onContextMenu={(e) => { e.preventDefault(); onRemove(); }}
    >
      <circle r="8" fill={color} fillOpacity="0.85" stroke="white" strokeWidth="1.5" />
      <text
        y="4"
        textAnchor="middle"
        fontSize="8"
        fill="rgba(0,0,0,0.7)"
        fontWeight="700"
      >
        {plant.commonName.slice(0, 2).toUpperCase()}
      </text>
    </g>
  );
}
