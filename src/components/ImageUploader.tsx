import { useRef } from "react";
import { useStore } from "../store";

export function ImageUploader() {
  const setImageDataUrl = useStore((s) => s.setImageDataUrl);
  const setInputMode = useStore((s) => s.setInputMode);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageDataUrl(e.target?.result as string);
      setInputMode("image");
    };
    reader.readAsDataURL(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Landscape Master Planner</h1>
        <p className="text-slate-400">Upload your property image to begin</p>
      </div>

      <div
        className="w-full max-w-xl h-64 border-2 border-dashed border-slate-600 rounded-xl flex flex-col items-center justify-center gap-4 hover:border-emerald-500 transition-colors cursor-pointer"
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Drop zone for property image"
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <div className="text-center">
          <p className="text-slate-300">Drop an image or click to browse</p>
          <p className="text-sm text-slate-500 mt-1">Satellite photos, aerial images, or hand-drawn sketches</p>
        </div>
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onChange} />

      <button
        onClick={() => setInputMode(null)}
        className="text-slate-500 hover:text-slate-300 text-sm"
      >
        ← Change mode
      </button>
    </div>
  );
}
