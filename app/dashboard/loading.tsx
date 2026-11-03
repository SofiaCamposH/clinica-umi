import { Loader2 } from "lucide-react";

export default function LoadingDashboard() {
  return (
    <div className="flex h-[80vh] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-4 bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
        <div className="relative">
          <div className="absolute inset-0 bg-umi-blue/20 rounded-full blur-xl animate-pulse"></div>
          <Loader2 className="h-12 w-12 animate-spin text-umi-blue relative z-10" />
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-umi-blue">Sincronizando con UMI Cloud...</p>
          <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-widest">Cargando Expedientes</p>
        </div>
      </div>
    </div>
  );
}