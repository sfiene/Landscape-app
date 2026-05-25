import { useStore } from "../../store";
import { ZoneLabel } from "./ZoneLabel";

interface LabelLayerProps {
  width: number;
  height: number;
}

export function LabelLayer({ width, height }: LabelLayerProps) {
  const zones = useStore((s) => s.zones);
  const phases = useStore((s) => s.phases);
  const activePhaseFilter = useStore((s) => s.activePhaseFilter);

  return (
    <g aria-label="Labels layer">
      {zones
        .filter((z) => z.polygon.length >= 3)
        .map((zone) => (
          <ZoneLabel
            key={zone.id}
            zone={zone}
            phase={phases.find((p) => p.id === zone.phase)}
            width={width}
            height={height}
            dimmed={activePhaseFilter !== null && zone.phase !== activePhaseFilter}
          />
        ))}
    </g>
  );
}
