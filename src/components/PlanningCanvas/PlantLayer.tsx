import { useStore } from "../../store";
import { PlantMarker } from "./PlantMarker";

interface PlantLayerProps {
  width: number;
  height: number;
}

export function PlantLayer({ width, height }: PlantLayerProps) {
  const plantMarkers = useStore((s) => s.plantMarkers);
  const plants = useStore((s) => s.plants);
  const removePlantMarker = useStore((s) => s.removePlantMarker);

  return (
    <g aria-label="Plants layer">
      {plantMarkers.map((marker) => (
        <PlantMarker
          key={marker.id}
          marker={marker}
          plant={plants.find((p) => p.id === marker.plantId)}
          width={width}
          height={height}
          onRemove={() => removePlantMarker(marker.id)}
        />
      ))}
    </g>
  );
}
