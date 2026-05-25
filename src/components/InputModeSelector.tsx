import { useStore } from "../store";

export function InputModeSelector() {
  const setInputMode = useStore((s) => s.setInputMode);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Landscape Master Planner</h1>
        <p className="text-slate-400 text-lg">Choose how to start your plan</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <ModeCard
          title="Upload Image"
          description="Use a satellite photo, aerial image, or hand-drawn sketch as your base layer"
          icon={<UploadIcon />}
          onClick={() => setInputMode("image")}
        />
        <ModeCard
          title="Draw Plot Plan"
          description="Enter lot dimensions and place structures to generate a to-scale plot plan"
          icon={<DrawIcon />}
          onClick={() => setInputMode("plot")}
        />
      </div>
    </div>
  );
}

interface ModeCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}

function ModeCard({ title, description, icon, onClick }: ModeCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-4 p-8 bg-slate-800 border-2 border-slate-700 rounded-xl hover:border-emerald-500 hover:bg-slate-750 transition-all duration-200 text-left group cursor-pointer"
    >
      <div className="w-16 h-16 flex items-center justify-center bg-emerald-500/10 rounded-full text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">{title}</h2>
        <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
      </div>
    </button>
  );
}

function UploadIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function DrawIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 9h6v6H9z" />
      <line x1="3" y1="9" x2="9" y2="9" />
      <line x1="15" y1="9" x2="21" y2="9" />
      <line x1="9" y1="3" x2="9" y2="9" />
      <line x1="15" y1="3" x2="15" y2="9" />
    </svg>
  );
}
