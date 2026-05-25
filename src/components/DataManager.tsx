import { useRef } from "react";
import { useStore } from "../store";
import { exportPlanJson, importPlanJson, exportPhaseSummary, exportCanvasPng } from "../utils/export";

interface DataManagerProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export function DataManager({ svgRef }: DataManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const getPlanSnapshot = useStore((s) => s.getPlanSnapshot);
  const phases = useStore((s) => s.phases);
  const zones = useStore((s) => s.zones);
  const loadPlan = useStore((s) => s.loadPlan);
  const setImageDataUrl = useStore((s) => s.setImageDataUrl);
  const setInputMode = useStore((s) => s.setInputMode);
  const meta = useStore((s) => s.meta);
  const setPlanMeta = useStore((s) => s.setPlanMeta);

  function handleExportJson() {
    exportPlanJson(getPlanSnapshot());
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    importPlanJson(file)
      .then(loadPlan)
      .catch((err) => alert(err.message));
    e.target.value = "";
  }

  function handleExportPng() {
    if (svgRef.current) exportCanvasPng(svgRef.current);
  }

  function handleExportPhases() {
    exportPhaseSummary(phases, zones);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageDataUrl(ev.target?.result as string);
      setInputMode("image");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      {/* Plan name */}
      <input
        type="text"
        value={meta.name}
        onChange={(e) => setPlanMeta({ name: e.target.value })}
        className="bg-transparent border-b border-transparent hover:border-slate-600 focus:border-emerald-500 focus:outline-none text-slate-200 text-sm px-1 w-44 transition-colors"
        aria-label="Plan name"
      />

      <div className="h-5 w-px bg-slate-700" />

      {/* Image upload */}
      <button
        onClick={() => imageInputRef.current?.click()}
        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        title="Upload base image"
      >
        Upload Image
      </button>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      <div className="h-5 w-px bg-slate-700" />

      <button
        onClick={handleExportJson}
        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        title="Export plan as JSON"
      >
        Export JSON
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        title="Import a saved plan"
      >
        Import
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />

      <button
        onClick={handleExportPng}
        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        title="Export canvas as PNG"
      >
        PNG
      </button>

      <button
        onClick={handleExportPhases}
        className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        title="Export phase summary as Markdown"
      >
        Phase Summary
      </button>
    </div>
  );
}
