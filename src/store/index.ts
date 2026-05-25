import { create } from "zustand";
import { generateId } from "../utils/id";
import { polygonsOverlap } from "../utils/geometry";
import type {
  PlanState,
  UIState,
  Zone,
  Phase,
  Plant,
  PlantMarker,
  Constraint,
  Structure,
  Point,
  InputMode,
  LotConfig,
  LayerVisibility,
} from "../types";

const DEFAULT_PHASES: Phase[] = [
  { id: 1, label: "Phase 1", color: "#22c55e", description: "Foundation planting and primary structures" },
  { id: 2, label: "Phase 2", color: "#3b82f6", description: "Secondary zones and accent plantings" },
  { id: 3, label: "Phase 3", color: "#a855f7", description: "Final details, hardscape, and water features" },
];

const DEFAULT_PLANTS: Plant[] = [
  { id: "plant_oak", commonName: "White Oak", botanicalName: "Quercus alba", zone: "3-9", height: "60-100 ft", sun: "full_sun", rootDepth: "deep", notes: "Long-lived shade tree" },
  { id: "plant_maple", commonName: "Red Maple", botanicalName: "Acer rubrum", zone: "3-9", height: "40-70 ft", sun: "full_sun", rootDepth: "moderate", notes: "Brilliant fall color" },
  { id: "plant_hosta", commonName: "Hosta", botanicalName: "Hosta spp.", zone: "3-9", height: "1-3 ft", sun: "full_shade", rootDepth: "shallow", notes: "Excellent shade groundcover" },
  { id: "plant_lavender", commonName: "Lavender", botanicalName: "Lavandula angustifolia", zone: "5-8", height: "1-3 ft", sun: "full_sun", rootDepth: "shallow", notes: "Drought tolerant once established" },
  { id: "plant_hydrangea", commonName: "Hydrangea", botanicalName: "Hydrangea macrophylla", zone: "5-9", height: "4-6 ft", sun: "part_shade", rootDepth: "moderate", notes: "Showy summer blooms" },
  { id: "plant_boxwood", commonName: "Boxwood", botanicalName: "Buxus sempervirens", zone: "5-9", height: "3-5 ft", sun: "part_shade", rootDepth: "shallow", notes: "Classic formal hedge" },
  { id: "plant_daylily", commonName: "Daylily", botanicalName: "Hemerocallis spp.", zone: "3-10", height: "1-3 ft", sun: "full_sun", rootDepth: "shallow", notes: "Low maintenance, repeat bloomer" },
  { id: "plant_orngrass", commonName: "Ornamental Grass", botanicalName: "Miscanthus sinensis", zone: "5-9", height: "4-7 ft", sun: "full_sun", rootDepth: "moderate", notes: "Movement and winter interest" },
];

const DEFAULT_PLAN: PlanState = {
  meta: { name: "My Landscape Plan", created: new Date().toISOString(), modified: new Date().toISOString() },
  inputMode: null,
  imageDataUrl: null,
  lotConfig: { width: 100, height: 80, orientation: 0, address: "" },
  phases: DEFAULT_PHASES,
  zones: [],
  plants: DEFAULT_PLANTS,
  plantMarkers: [],
  constraints: [],
  structures: [],
};

const DEFAULT_UI: UIState = {
  activePhaseFilter: null,
  selectedZoneId: null,
  selectedConstraintId: null,
  selectedPlantId: null,
  layerVisibility: { base: true, structures: true, constraints: true, zones: true, plants: true, labels: true },
  canvasTransform: { scale: 1, translateX: 0, translateY: 0 },
  sidebarTab: "zones",
  drawing: { active: false, mode: null, points: [], editingId: null },
};

interface AppStore extends PlanState, UIState {
  planningStarted: boolean;
  startPlanning: () => void;
  // Plan actions
  setInputMode: (mode: InputMode) => void;
  setImageDataUrl: (url: string | null) => void;
  setLotConfig: (config: Partial<LotConfig>) => void;
  setPlanMeta: (meta: Partial<PlanState["meta"]>) => void;
  loadPlan: (plan: PlanState) => void;
  getPlanSnapshot: () => PlanState;

  // Zone actions
  addZone: (zone: Omit<Zone, "id">) => string;
  updateZone: (id: string, updates: Partial<Zone>) => void;
  deleteZone: (id: string) => void;

  // Phase actions
  addPhase: (phase: Omit<Phase, "id">) => void;
  updatePhase: (id: number, updates: Partial<Phase>) => void;
  deletePhase: (id: number) => void;

  // Plant actions
  addPlant: (plant: Omit<Plant, "id">) => string;
  updatePlant: (id: string, updates: Partial<Plant>) => void;
  deletePlant: (id: string) => void;
  addPlantMarker: (marker: Omit<PlantMarker, "id">) => void;
  removePlantMarker: (id: string) => void;

  // Constraint actions
  addConstraint: (constraint: Omit<Constraint, "id">) => void;
  updateConstraint: (id: string, updates: Partial<Constraint>) => void;
  deleteConstraint: (id: string) => void;

  // Structure actions
  addStructure: (structure: Omit<Structure, "id">) => void;
  updateStructure: (id: string, updates: Partial<Structure>) => void;
  deleteStructure: (id: string) => void;

  // UI actions
  setActivePhaseFilter: (phase: number | null) => void;
  setSelectedZoneId: (id: string | null) => void;
  setSelectedConstraintId: (id: string | null) => void;
  setSelectedPlantId: (id: string | null) => void;
  setLayerVisibility: (updates: Partial<LayerVisibility>) => void;
  setCanvasTransform: (transform: Partial<UIState["canvasTransform"]>) => void;
  setSidebarTab: (tab: UIState["sidebarTab"]) => void;

  // Drawing actions
  startDrawing: (mode: UIState["drawing"]["mode"]) => void;
  addDrawingPoint: (point: Point) => void;
  updateLastDrawingPoint: (point: Point) => void;
  finishDrawing: () => Zone | null;
  cancelDrawing: () => void;
  removeLastPoint: () => void;
  startEditingZone: (id: string) => void;
}

function computeZoneConstraintWarnings(zones: Zone[], constraints: Constraint[]): Zone[] {
  return zones.map((zone) => {
    const overlapping = constraints
      .filter((c) => c.path.length >= 2 && polygonsOverlap(zone.polygon, c.path))
      .map((c) => c.id);
    return { ...zone, constraints: overlapping };
  });
}

export const useStore = create<AppStore>((set, get) => ({
  ...DEFAULT_PLAN,
  ...DEFAULT_UI,
  planningStarted: false,

  setInputMode: (mode) => set({ inputMode: mode }),
  setImageDataUrl: (url) => set({ imageDataUrl: url }),
  setLotConfig: (config) => set((s) => ({ lotConfig: { ...s.lotConfig, ...config } })),
  setPlanMeta: (meta) => set((s) => ({ meta: { ...s.meta, ...meta } })),

  startPlanning: () => set({ planningStarted: true }),
  loadPlan: (plan) => set({ ...plan, ...DEFAULT_UI, planningStarted: true }),

  getPlanSnapshot: (): PlanState => {
    const s = get();
    return {
      meta: s.meta,
      inputMode: s.inputMode,
      imageDataUrl: s.imageDataUrl,
      lotConfig: s.lotConfig,
      phases: s.phases,
      zones: s.zones,
      plants: s.plants,
      plantMarkers: s.plantMarkers,
      constraints: s.constraints,
      structures: s.structures,
    };
  },

  addZone: (zone) => {
    const id = generateId("zone");
    set((s) => {
      const newZone: Zone = { ...zone, id };
      const updated = computeZoneConstraintWarnings([...s.zones, newZone], s.constraints);
      return { zones: updated };
    });
    return id;
  },

  updateZone: (id, updates) => set((s) => {
    const updated = s.zones.map((z) => z.id === id ? { ...z, ...updates } : z);
    return { zones: computeZoneConstraintWarnings(updated, s.constraints) };
  }),

  deleteZone: (id) => set((s) => ({
    zones: s.zones.filter((z) => z.id !== id),
    selectedZoneId: s.selectedZoneId === id ? null : s.selectedZoneId,
  })),

  addPhase: (phase) => set((s) => {
    const id = Math.max(0, ...s.phases.map((p) => p.id)) + 1;
    return { phases: [...s.phases, { ...phase, id }] };
  }),

  updatePhase: (id, updates) => set((s) => ({
    phases: s.phases.map((p) => p.id === id ? { ...p, ...updates } : p),
  })),

  deletePhase: (id) => set((s) => ({
    phases: s.phases.filter((p) => p.id !== id),
    zones: s.zones.map((z) => z.phase === id ? { ...z, phase: s.phases[0]?.id ?? 1 } : z),
  })),

  addPlant: (plant) => {
    const id = generateId("plant");
    set((s) => ({ plants: [...s.plants, { ...plant, id }] }));
    return id;
  },

  updatePlant: (id, updates) => set((s) => ({
    plants: s.plants.map((p) => p.id === id ? { ...p, ...updates } : p),
  })),

  deletePlant: (id) => set((s) => ({
    plants: s.plants.filter((p) => p.id !== id),
    plantMarkers: s.plantMarkers.filter((m) => m.plantId !== id),
  })),

  addPlantMarker: (marker) => set((s) => ({
    plantMarkers: [...s.plantMarkers, { ...marker, id: generateId("marker") }],
  })),

  removePlantMarker: (id) => set((s) => ({
    plantMarkers: s.plantMarkers.filter((m) => m.id !== id),
  })),

  addConstraint: (constraint) => set((s) => {
    const newConstraint: Constraint = { ...constraint, id: generateId("con") };
    const zones = computeZoneConstraintWarnings(s.zones, [...s.constraints, newConstraint]);
    return { constraints: [...s.constraints, newConstraint], zones };
  }),

  updateConstraint: (id, updates) => set((s) => {
    const updated = s.constraints.map((c) => c.id === id ? { ...c, ...updates } : c);
    return { constraints: updated, zones: computeZoneConstraintWarnings(s.zones, updated) };
  }),

  deleteConstraint: (id) => set((s) => {
    const updated = s.constraints.filter((c) => c.id !== id);
    return { constraints: updated, zones: computeZoneConstraintWarnings(s.zones, updated) };
  }),

  addStructure: (structure) => set((s) => ({
    structures: [...s.structures, { ...structure, id: generateId("struct") }],
  })),

  updateStructure: (id, updates) => set((s) => ({
    structures: s.structures.map((st) => st.id === id ? { ...st, ...updates } : st),
  })),

  deleteStructure: (id) => set((s) => ({
    structures: s.structures.filter((st) => st.id !== id),
  })),

  setActivePhaseFilter: (phase) => set({ activePhaseFilter: phase }),
  setSelectedZoneId: (id) => set({ selectedZoneId: id }),
  setSelectedConstraintId: (id) => set({ selectedConstraintId: id }),
  setSelectedPlantId: (id) => set({ selectedPlantId: id }),
  setLayerVisibility: (updates) => set((s) => ({ layerVisibility: { ...s.layerVisibility, ...updates } })),
  setCanvasTransform: (transform) => set((s) => ({ canvasTransform: { ...s.canvasTransform, ...transform } })),
  setSidebarTab: (tab) => set({ sidebarTab: tab }),

  startDrawing: (mode) => set({ drawing: { active: true, mode, points: [], editingId: null } }),

  addDrawingPoint: (point) => set((s) => ({
    drawing: { ...s.drawing, points: [...s.drawing.points, point] },
  })),

  updateLastDrawingPoint: (point) => set((s) => {
    const pts = s.drawing.points;
    if (pts.length === 0) return {};
    return { drawing: { ...s.drawing, points: [...pts.slice(0, -1), point] } };
  }),

  removeLastPoint: () => set((s) => ({
    drawing: { ...s.drawing, points: s.drawing.points.slice(0, -1) },
  })),

  finishDrawing: () => {
    const s = get();
    if (s.drawing.points.length < 3) return null;
    const zone: Omit<Zone, "id"> = {
      label: `Z${s.zones.length + 1}`,
      name: `Zone ${s.zones.length + 1}`,
      phase: s.phases[0]?.id ?? 1,
      polygon: s.drawing.points,
      color: s.phases.find((p) => p.id === (s.phases[0]?.id ?? 1))?.color ?? "#22c55e",
      items: [],
      constraints: [],
      notes: "",
    };
    const id = get().addZone(zone);
    set({ drawing: DEFAULT_UI.drawing, selectedZoneId: id, sidebarTab: "zones" });
    return { ...zone, id };
  },

  cancelDrawing: () => set({ drawing: DEFAULT_UI.drawing }),

  startEditingZone: (id) => {
    const zone = get().zones.find((z) => z.id === id);
    if (!zone) return;
    set({ drawing: { active: true, mode: "zone", points: zone.polygon, editingId: id } });
  },
}));
