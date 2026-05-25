import { useRef } from "react";
import { useStore } from "./store";
import { InputModeSelector } from "./components/InputModeSelector";
import { ImageUploader } from "./components/ImageUploader";
import { PlotPlanBuilder } from "./components/PlotPlanBuilder";
import { PlanningCanvas } from "./components/PlanningCanvas";
import { Sidebar } from "./components/Sidebar";
import { DataManager } from "./components/DataManager";
import "./index.css";

export default function App() {
  const inputMode = useStore((s) => s.inputMode);
  const imageDataUrl = useStore((s) => s.imageDataUrl);
  const planningStarted = useStore((s) => s.planningStarted);
  const setInputMode = useStore((s) => s.setInputMode);
  const svgRef = useRef<SVGSVGElement>(null);

  // No mode selected
  if (inputMode === null) {
    return <div className="h-full"><InputModeSelector /></div>;
  }

  // Image mode — need to upload an image first
  if (inputMode === "image" && !imageDataUrl) {
    return <div className="h-full"><ImageUploader /></div>;
  }

  // Plot mode — configure the lot first
  if (inputMode === "plot" && !planningStarted) {
    return <div className="h-full"><PlotPlanBuilder /></div>;
  }

  // Full planning interface
  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-3 px-4 py-2 bg-slate-800 border-b border-slate-700 shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center text-white text-xs font-bold">L</div>
          <span className="text-sm font-semibold text-white hidden sm:block">Landscape Planner</span>
        </div>
        <div className="h-5 w-px bg-slate-700 shrink-0" />
        <div className="flex-1 overflow-x-auto">
          <DataManager svgRef={svgRef} />
        </div>
        <button
          onClick={() => setInputMode(null)}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors shrink-0 ml-2"
        >
          ← New Plan
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <PlanningCanvas svgRef={svgRef} />
        <Sidebar />
      </div>
    </div>
  );
}
