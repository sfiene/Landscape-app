import { useStore } from "../../store";

interface BaseLayerProps {
  width: number;
  height: number;
}

export function BaseLayer({ width, height }: BaseLayerProps) {
  const inputMode = useStore((s) => s.inputMode);
  const imageDataUrl = useStore((s) => s.imageDataUrl);
  const lotConfig = useStore((s) => s.lotConfig);

  if (inputMode === "image" && imageDataUrl) {
    return (
      <image
        href={imageDataUrl}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  // Generated plot plan SVG base
  return (
    <g>
      <rect x="0" y="0" width={width} height={height} fill="#1e2d3d" />
      {/* Grid lines */}
      {Array.from({ length: 11 }, (_, i) => i * 10).map((pct) => (
        <g key={pct}>
          <line
            x1={(pct / 100) * width} y1="0"
            x2={(pct / 100) * width} y2={height}
            stroke="#1e3a5f" strokeWidth="0.5" opacity="0.5"
          />
          <line
            x1="0" y1={(pct / 100) * height}
            x2={width} y2={(pct / 100) * height}
            stroke="#1e3a5f" strokeWidth="0.5" opacity="0.5"
          />
        </g>
      ))}
      {/* Lot boundary */}
      <rect x="2" y="2" width={width - 4} height={height - 4} fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="6 3" />
      {/* Dimension labels */}
      <text x={width / 2} y={height - 6} fill="#475569" fontSize="11" textAnchor="middle">
        {lotConfig.width} ft
      </text>
      <text x="10" y={height / 2} fill="#475569" fontSize="11" textAnchor="middle"
        transform={`rotate(-90, 10, ${height / 2})`}>
        {lotConfig.height} ft
      </text>
      {/* North indicator */}
      <g transform={`translate(${width - 24}, 24)`}>
        <circle cx="0" cy="0" r="14" fill="#1e293b" stroke="#334155" />
        <text x="0" y="4" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">N</text>
        <line x1="0" y1="-14" x2="0" y2="-5" stroke="#64748b" strokeWidth="1.5" />
      </g>
    </g>
  );
}
