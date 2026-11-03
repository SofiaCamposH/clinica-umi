"use client";

import { useState, useEffect } from "react";
import { Activity, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";

export function EvolucionTimeline({ pacienteId, fisioActual }: { pacienteId: string, fisioActual: any }) {
  const supabase = createClient();
  const [notas, setNotas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [subjetivo, setSubjetivo] = useState("");
  const [eva, setEva] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [goniometria, setGoniometria] = useState("");
  const [analisis, setAnalisis] = useState("");
  const [fase, setFase] = useState("");
  const [plan, setPlan] = useState("");

  const [pin, setPin] = useState("");
  const [errorPin, setErrorPin] = useState(false);
  const [isGuardando, setIsGuardando] = useState(false);

  const cargarNotas = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("notas_soap")
      .select("*")
      .eq("paciente_id", pacienteId)
      .order("created_at", { ascending: false });
    if (data) setNotas(data);
    setIsLoading(false);
  };

  useEffect(() => {
    cargarNotas();
  }, [pacienteId]);

  const handleGuardar = async () => {
    // VALIDACIÓN CON EL NIP REAL DEL PERFIL
    if (!fisioActual?.pin_firma || String(pin).trim() !== String(fisioActual.pin_firma).trim()) {
      setErrorPin(true);
      setPin("");
      return;
    }
    setErrorPin(false);
    setIsGuardando(true);

    const fechaStr = new Date().toLocaleDateString('es-MX');
    const horaStr = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

    const { error } = await supabase.from('notas_soap').insert([{
      paciente_id: pacienteId,
      fisio_nombre: fisioActual.nombre_completo,
      fisio_cedula: fisioActual.cedula,
      fecha: fechaStr,
      hora: horaStr,
      subjetivo, eva, objetivo, goniometria, analisis, fase, plan
    }]);

    setIsGuardando(false);
    if (!error) {
      setSubjetivo(""); setEva(""); setObjetivo(""); setGoniometria("");
      setAnalisis(""); setFase(""); setPlan(""); setPin("");
      cargarNotas();
    } else {
      alert("Error al guardar: " + error.message);
    }
  };

  return (
    <div className="flex flex-col gap-8 print:m-0 print:p-0">
      
      {/* Formulario SOAP */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm print:hidden">
        <h3 className="text-lg font-bold text-umi-blue mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5" /> Registro de Sesión Subsecuente
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="border rounded-lg p-4 bg-zinc-50/50">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-xs bg-indigo-900 text-white px-2 py-1 rounded">S</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Dolor (EVA)</span>
                <Input className="h-7 w-16 text-xs text-center bg-white" placeholder="3/10" value={eva} onChange={e=>setEva(e.target.value)} />
              </div>
            </div>
            <Textarea className="h-20 text-xs resize-none bg-white" placeholder="Subjetivo..." value={subjetivo} onChange={e=>setSubjetivo(e.target.value)} />
          </div>

          <div className="border rounded-lg p-4 bg-zinc-50/50">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-xs bg-orange-600 text-white px-2 py-1 rounded">O</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Dato Clave</span>
                <Input className="h-7 w-24 text-xs text-center bg-white" placeholder="Ej. Flexión 140°" value={goniometria} onChange={e=>setGoniometria(e.target.value)} />
              </div>
            </div>
            <Textarea className="h-20 text-xs resize-none bg-white" placeholder="Objetivo..." value={objetivo} onChange={e=>setObjetivo(e.target.value)} />
          </div>

          <div className="border rounded-lg p-4 bg-zinc-50/50">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-xs bg-teal-600 text-white px-2 py-1 rounded">A</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Fase actual</span>
                <Input className="h-7 w-24 text-xs text-center bg-white" placeholder="Ej. Readaptación" value={fase} onChange={e=>setFase(e.target.value)} />
              </div>
            </div>
            <Textarea className="h-20 text-xs resize-none bg-white" placeholder="Análisis..." value={analisis} onChange={e=>setAnalisis(e.target.value)} />
          </div>

          <div className="border rounded-lg p-4 bg-zinc-50/50">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-xs bg-indigo-600 text-white px-2 py-1 rounded">P</span>
            </div>
            <Textarea className="h-20 text-xs resize-none bg-white" placeholder="Plan Terapéutico..." value={plan} onChange={e=>setPlan(e.target.value)} />
          </div>
        </div>

        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <Label className="text-sm font-bold text-umi-blue flex items-center gap-2"><Lock className="h-4 w-4" /> Firma Digital (Fisioterapeuta)</Label>
            <p className="text-xs text-zinc-500 mt-1">Al sellar esta nota, quedará guardada permanentemente bajo el usuario <b>{fisioActual?.nombre_completo}</b> cumpliendo con la NOM-004.</p>
            {errorPin && <p className="text-xs text-red-500 font-bold mt-1">NIP incorrecto. Ingresa tu NIP real de perfil.</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Input type="password" maxLength={4} placeholder="NIP" value={pin} onChange={e => setPin(e.target.value)} className={`w-20 text-center tracking-widest bg-white ${errorPin ? 'border-red-500 ring-1 ring-red-500' : ''}`} />
            <Button onClick={handleGuardar} disabled={isGuardando || !subjetivo} className="bg-umi-blue hover:bg-indigo-900 text-white shadow-sm">
              {isGuardando ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sellar y Guardar</>}
            </Button>
          </div>
        </div>
      </div>

      {/* TIMELINE DE NOTAS GUARDADAS (MUESTRA TU FIRMA REAL) */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-umi-blue border-b pb-2 print:text-sm">Historial de Evolución</h3>
        {isLoading ? (
          <div className="text-center p-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-umi-blue" /></div>
        ) : notas.length === 0 ? (
          <p className="text-sm text-zinc-500 text-center italic p-8 border border-dashed rounded-xl bg-zinc-50">No hay notas registradas para este paciente.</p>
        ) : (
          <div className="relative border-l-2 border-indigo-100 ml-4 space-y-8 pb-8 print:border-none print:ml-0 print:space-y-4">
            {notas.map((nota) => (
              <div key={nota.id} className="relative pl-6 print:pl-0 print:page-break-inside-avoid">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-umi-blue ring-4 ring-white print:hidden" />
                
                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm print:shadow-none print:border-zinc-400 print:rounded-none">
                  <div className="flex justify-between items-start mb-4 border-b border-zinc-100 pb-3">
                    <div>
                      <p className="font-bold text-sm text-zinc-800">{nota.fecha} <span className="text-zinc-400 font-normal">a las {nota.hora}</span></p>
                      <p className="text-[11px] text-umi-blue font-bold flex items-center gap-1 mt-1">
                        <Lock className="h-3 w-3" /> Sellado por {nota.fisio_nombre}
                      </p>
                    </div>
                    
                    {/* AQUÍ INYECTAMOS TU FIRMA GUARDADA DEL PERFIL */}
                    {fisioActual?.firma_digital && (
                      <img src={fisioActual.firma_digital} alt="Firma" className="h-10 object-contain mix-blend-multiply opacity-90" />
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <div><p className="font-bold text-[10px] text-zinc-400 uppercase mb-1">S - Subjetivo (EVA: {nota.eva || '-'})</p><p className="text-zinc-700 bg-zinc-50 p-2 rounded">{nota.subjetivo}</p></div>
                    <div><p className="font-bold text-[10px] text-zinc-400 uppercase mb-1">O - Objetivo (Dato: {nota.goniometria || '-'})</p><p className="text-zinc-700 bg-zinc-50 p-2 rounded">{nota.objetivo}</p></div>
                    <div><p className="font-bold text-[10px] text-zinc-400 uppercase mb-1">A - Análisis (Fase: {nota.fase || '-'})</p><p className="text-zinc-700 bg-zinc-50 p-2 rounded">{nota.analisis}</p></div>
                    <div><p className="font-bold text-[10px] text-zinc-400 uppercase mb-1">P - Plan Terapéutico</p><p className="text-zinc-700 bg-zinc-50 p-2 rounded">{nota.plan}</p></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}