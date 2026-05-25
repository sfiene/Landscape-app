import { useStore } from "../../store";
import { ZonePolygon } from "./ZonePolygon";

interface ZoneLayerProps {
  width: number;
  height: number;
}

export function ZoneLayer({ width, height }: ZoneLayerProps) {
  const zones = useStore((s) => s.zones);
  const selectedZoneId = useStore((s) => s.selectedZoneId);
  const activePhaseFilter = useStore((s) => s.activePhaseFilter);
  const setSelectedZoneId = useStore((s) => s.setSelectedZoneId);
  const setSidebarTab = useStore((s) => s.setSidebarTab);

  function handleSelect(id: string) {
    setSelectedZoneId(id === selectedZoneId ? null : id);
    setSidebarTab("zones");
  }

  return (
    <g aria-label="Zones layer">
      {zones.map((zone) => (
        <ZonePolygon
          key={zone.id}
          zone={zone}
          width={width}
          height={height}
          selected={zone.id === selectedZoneId}
          dimmed={activePhaseFilter !== null && zone.phase !== activePhaseFilter}
          onSelect={() => handleSelect(zone.id)}
        />
      ))}
    </g>
  );
}
