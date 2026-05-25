import { useStore } from "../../store";

export function LotDimensionsForm() {
  const lotConfig = useStore((s) => s.lotConfig);
  const setLotConfig = useStore((s) => s.setLotConfig);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Lot Dimensions</h3>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs text-slate-400 mb-1 block">Width (ft)</span>
          <input
            type="number"
            min="10"
            max="1000"
            value={lotConfig.width}
            onChange={(e) => setLotConfig({ width: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </label>
        <label className="block">
          <span className="text-xs text-slate-400 mb-1 block">Depth (ft)</span>
          <input
            type="number"
            min="10"
            max="1000"
            value={lotConfig.height}
            onChange={(e) => setLotConfig({ height: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs text-slate-400 mb-1 block">North orientation (degrees)</span>
        <input
          type="number"
          min="0"
          max="359"
          value={lotConfig.orientation}
          onChange={(e) => setLotConfig({ orientation: Number(e.target.value) })}
          className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
        />
      </label>

      <label className="block">
        <span className="text-xs text-slate-400 mb-1 block">Property address (optional)</span>
        <input
          type="text"
          value={lotConfig.address}
          onChange={(e) => setLotConfig({ address: e.target.value })}
          placeholder="123 Main St"
          className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-500"
        />
      </label>
    </div>
  );
}
