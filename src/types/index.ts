// All coordinates are percentages of canvas dimensions (0–100)
export type Point = { x: number; y: number };

export type ConstraintType = "gas_line" | "easement" | "setback" | "drainage" | "other";

export type RootDepth = "shallow" | "moderate" | "deep";

export type StructureType = "house" | "garage" | "sunroom" | "shed" | "patio" | "other";

export type SunExposure = "full_sun" | "part_shade" | "full_shade";

export interface Zone {
  id: string;
  label: string;
  name: string;
  phase: number;
  polygon: Point[];
  color: string;
  items: string[];
  constraints: string[];
  notes: string;
}

export interface Phase {
  id: number;
  label: string;
  color: string;
  description: string;
}

export interface Plant {
  id: string;
  commonName: string;
  botanicalName: string;
  zone: string;
  height: string;
  sun: SunExposure;
  rootDepth: RootDepth;
  notes: string;
}

export interface PlantMarker {
  id: string;
  plantId: string;
  position: Point;
  zoneId?: string;
}

export interface Constraint {
  id: string;
  type: ConstraintType;
  label: string;
  path: Point[];
  color: string;
  warning: string;
}

export interface Structure {
  id: string;
  label: string;
  type: StructureType;
  polygon: Point[];
  existing: boolean;
}

export type InputMode = "image" | "plot" | null;

export interface LotConfig {
  width: number;
  height: number;
  orientation: number;
  address: string;
}

export interface LayerVisibility {
  base: boolean;
  structures: boolean;
  constraints: boolean;
  zones: boolean;
  plants: boolean;
  labels: boolean;
}

export interface CanvasTransform {
  scale: number;
  translateX: number;
  translateY: number;
}

export interface PlanState {
  meta: {
    name: string;
    created: string;
    modified: string;
  };
  inputMode: InputMode;
  imageDataUrl: string | null;
  lotConfig: LotConfig;
  phases: Phase[];
  zones: Zone[];
  plants: Plant[];
  plantMarkers: PlantMarker[];
  constraints: Constraint[];
  structures: Structure[];
}

export interface DrawingState {
  active: boolean;
  mode: "zone" | "constraint" | "structure" | null;
  points: Point[];
  editingId: string | null;
}

export interface UIState {
  activePhaseFilter: number | null;
  selectedZoneId: string | null;
  selectedConstraintId: string | null;
  selectedPlantId: string | null;
  layerVisibility: LayerVisibility;
  canvasTransform: CanvasTransform;
  sidebarTab: "zones" | "plants" | "constraints" | "phases" | "layers";
  drawing: DrawingState;
}
