import { useState } from "react";
import { useStore } from "../../store";
import type { SunExposure, RootDepth, Plant } from "../../types";

const SUN_LABELS: Record<SunExposure, string> = {
  full_sun: "Full Sun",
  part_shade: "Part Shade",
  full_shade: "Full Shade",
};

const ROOT_LABELS: Record<RootDepth, string> = {
  shallow: "Shallow",
  moderate: "Moderate",
  deep: "Deep",
};

const ROOT_COLORS: Record<RootDepth, string> = {
  shallow: "#86efac",
  moderate: "#fdba74",
  deep: "#93c5fd",
};

export function PlantPalette() {
  const plants = useStore((s) => s.plants);
  const addPlant = useStore((s) => s.addPlant);
  const deletePlant = useStore((s) => s.deletePlant);
  const selectedPlantId = useStore((s) => s.selectedPlantId);
  const setSelectedPlantId = useStore((s) => s.setSelectedPlantId);
  const [search, setSearch] = useState("");
  const [filterSun, setFilterSun] = useState<SunExposure | "">("");
  const [filterRoot, setFilterRoot] = useState<RootDepth | "">("");
  const [showAddForm, setShowAddForm] = useState(false);

  const filtered = plants.filter((p) => {
    const matchesSearch =
      !search ||
      p.commonName.toLowerCase().includes(search.toLowerCase()) ||
      p.botanicalName.toLowerCase().includes(search.toLowerCase());
    const matchesSun = !filterSun || p.sun === filterSun;
    const matchesRoot = !filterRoot || p.rootDepth === filterRoot;
    return matchesSearch && matchesSun && matchesRoot;
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Plant Palette</h3>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-xs text-emerald-400 hover:text-emerald-300"
        >
          {showAddForm ? "Cancel" : "+ Add"}
        </button>
      </div>

      {showAddForm && <AddPlantForm onAdd={(p) => { addPlant(p); setShowAddForm(false); }} />}

      {/* Search & filters */}
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search plants..."
        className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
      />

      <div className="flex gap-2">
        <select
          value={filterSun}
          onChange={(e) => setFilterSun(e.target.value as SunExposure | "")}
          className="flex-1 bg-slate-700 border border-slate-600 rounded px-1 py-1 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="">All sun</option>
          {(Object.keys(SUN_LABELS) as SunExposure[]).map((k) => (
            <option key={k} value={k}>{SUN_LABELS[k]}</option>
          ))}
        </select>
        <select
          value={filterRoot}
          onChange={(e) => setFilterRoot(e.target.value as RootDepth | "")}
          className="flex-1 bg-slate-700 border border-slate-600 rounded px-1 py-1 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="">All roots</option>
          {(Object.keys(ROOT_LABELS) as RootDepth[]).map((k) => (
            <option key={k} value={k}>{ROOT_LABELS[k]}</option>
          ))}
        </select>
      </div>

      {/* Plant mode hint */}
      {selectedPlantId && (
        <div className="bg-emerald-900/40 border border-emerald-700/50 rounded px-2 py-1.5 text-xs text-emerald-300 flex items-center justify-between">
          <span>Click canvas to place</span>
          <button onClick={() => setSelectedPlantId(null)} className="text-emerald-500 hover:text-white">✕</button>
        </div>
      )}

      {/* Plant list */}
      <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
        {filtered.map((plant) => (
          <PlantEntry
            key={plant.id}
            plant={plant}
            selected={plant.id === selectedPlantId}
            onSelect={() => setSelectedPlantId(plant.id === selectedPlantId ? null : plant.id)}
            onDelete={() => deletePlant(plant.id)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-4">No plants match your filters</p>
        )}
      </div>
    </div>
  );
}

function PlantEntry({ plant, selected, onSelect, onDelete }: {
  plant: Plant;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`p-2 rounded-lg border transition-colors cursor-pointer group ${
        selected
          ? "bg-emerald-900/40 border-emerald-600"
          : "bg-slate-700/50 border-slate-700 hover:border-slate-600"
      }`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      aria-label={`${plant.commonName} — click to ${selected ? "deselect" : "select for placement"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm text-white font-medium truncate">{plant.commonName}</div>
          <div className="text-xs text-slate-500 italic truncate">{plant.botanicalName}</div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="text-slate-600 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          aria-label={`Delete ${plant.commonName}`}
        >✕</button>
      </div>
      <div className="flex flex-wrap gap-1 mt-1.5">
        <Badge color={ROOT_COLORS[plant.rootDepth]}>{ROOT_LABELS[plant.rootDepth]} root</Badge>
        <Badge color="#94a3b8">{SUN_LABELS[plant.sun]}</Badge>
        <Badge color="#64748b">Zone {plant.zone}</Badge>
      </div>
      {plant.notes && <p className="text-xs text-slate-500 mt-1 truncate">{plant.notes}</p>}
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="text-xs px-1.5 py-0.5 rounded"
      style={{ backgroundColor: `${color}22`, color }}
    >
      {children}
    </span>
  );
}

interface AddPlantFormProps {
  onAdd: (plant: Omit<Plant, "id">) => void;
}

function AddPlantForm({ onAdd }: AddPlantFormProps) {
  const [form, setForm] = useState({
    commonName: "",
    botanicalName: "",
    zone: "5-9",
    height: "",
    sun: "full_sun" as SunExposure,
    rootDepth: "moderate" as RootDepth,
    notes: "",
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.commonName.trim()) return;
    onAdd(form);
  }

  return (
    <form onSubmit={submit} className="space-y-2 bg-slate-700/40 rounded-lg p-3 border border-slate-600">
      <input
        type="text"
        value={form.commonName}
        onChange={(e) => setForm((f) => ({ ...f, commonName: e.target.value }))}
        placeholder="Common name *"
        required
        className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
      />
      <input
        type="text"
        value={form.botanicalName}
        onChange={(e) => setForm((f) => ({ ...f, botanicalName: e.target.value }))}
        placeholder="Botanical name"
        className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
      />
      <div className="grid grid-cols-2 gap-2">
        <select
          value={form.sun}
          onChange={(e) => setForm((f) => ({ ...f, sun: e.target.value as SunExposure }))}
          className="bg-slate-700 border border-slate-600 rounded px-1 py-1 text-xs text-slate-300 focus:outline-none"
        >
          {(Object.keys(SUN_LABELS) as SunExposure[]).map((k) => (
            <option key={k} value={k}>{SUN_LABELS[k]}</option>
          ))}
        </select>
        <select
          value={form.rootDepth}
          onChange={(e) => setForm((f) => ({ ...f, rootDepth: e.target.value as RootDepth }))}
          className="bg-slate-700 border border-slate-600 rounded px-1 py-1 text-xs text-slate-300 focus:outline-none"
        >
          {(Object.keys(ROOT_LABELS) as RootDepth[]).map((k) => (
            <option key={k} value={k}>{ROOT_LABELS[k]}</option>
          ))}
        </select>
      </div>
      <input
        type="text"
        value={form.zone}
        onChange={(e) => setForm((f) => ({ ...f, zone: e.target.value }))}
        placeholder="USDA zone (e.g. 5-9)"
        className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
      />
      <button
        type="submit"
        className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs rounded font-medium"
      >
        Add Plant
      </button>
    </form>
  );
}
