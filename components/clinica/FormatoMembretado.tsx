"use client";

import { useState, useRef, useEffect } from "react";
import { Printer, Search, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";

export function FormatoMembretado({ pacientes, fisioActual }: { pacientes: any[], fisioActual: any }) {
  
  const [busquedaPaciente, setBusquedaPaciente] = useState("");
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState<any>(null);

  const [tipoDocumento, setTipoDocumento] = useState("CONSTANCIA DE ASISTENCIA A FISIOTERAPIA");
  const [contenido, setContenido] = useState("");
  
  const fechaHoy = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });

  const pacientesFiltrados = pacientes.filter(p => 
    p.nombre_completo.toLowerCase().includes(busquedaPaciente.toLowerCase()) ||
    p.folio?.toLowerCase().includes(busquedaPaciente.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMostrarDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full print:block print:m-0 print:p-0">
      
      {/* PANEL IZQUIERDO: CONTROLES */}
      <div className="w-full lg:w-[40%] flex flex-col gap-6 print:hidden">
        <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm space-y-5">
          
          <div className="relative" ref={dropdownRef}>
            <Label className="text-xs font-bold text-umi-blue">Buscar Paciente</Label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input 
                placeholder="Escribe el nombre o folio..." 
                className="pl-9 bg-zinc-50 border-zinc-200"
                value={pacienteSeleccionado ? pacienteSeleccionado.nombre_completo : busquedaPaciente}
                onChange={(e) => {
                  setBusquedaPaciente(e.target.value);
                  setPacienteSeleccionado(null);
                  setMostrarDropdown(true);
                }}
                onFocus={() => setMostrarDropdown(true)}
              />
              {pacienteSeleccionado && (
                <button onClick={() => {setPacienteSeleccionado(null); setBusquedaPaciente("");}} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-red-500"><X className="h-4 w-4" /></button>
              )}
            </div>

            {mostrarDropdown && !pacienteSeleccionado && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-zinc-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {pacientesFiltrados.length > 0 ? (
                  <div className="p-1">
                    {pacientesFiltrados.map(p => (
                      <div key={p.id} onClick={() => {setPacienteSeleccionado(p); setMostrarDropdown(false); setBusquedaPaciente("");}} className="px-3 py-2 text-sm hover:bg-umi-blue/10 hover:text-umi-blue rounded-md cursor-pointer flex justify-between items-center transition-colors">
                        <span className="font-medium">{p.nombre_completo}</span>
                        <span className="text-[10px] text-zinc-500 font-mono bg-zinc-100 px-1.5 py-0.5 rounded">{p.folio}</span>
                      </div>
                    ))}
                  </div>
                ) : (<div className="p-4 text-sm text-center text-zinc-500">No hay resultados.</div>)}
              </div>
            )}
          </div>

          <div>
            <Label className="text-xs font-bold text-umi-blue">Título del Documento</Label>
            <Input value={tipoDocumento} onChange={e => setTipoDocumento(e.target.value)} className="mt-1 font-bold text-zinc-700 bg-zinc-50" />
          </div>

          <div>
            <Label className="text-xs font-bold text-umi-blue">Cuerpo / Redacción Libre</Label>
            <Textarea 
              value={contenido} 
              onChange={e => setContenido(e.target.value)} 
              className="mt-1 h-64 resize-none bg-zinc-50 text-sm leading-relaxed" 
              placeholder="A quien corresponda: Por medio de la presente hago constar que..."
            />
          </div>

          <Button onClick={() => window.print()} className="w-full bg-umi-blue hover:bg-indigo-900 text-white shadow-sm h-12">
            <Printer className="mr-2 h-5 w-5" /> Imprimir Documento
          </Button>

        </div>
      </div>

      {/* PANEL DERECHO: PREVISUALIZACIÓN A4 */}
      <div className="w-full lg:w-[60%] flex justify-center bg-zinc-200/50 rounded-xl p-4 overflow-y-auto print:p-0 print:bg-white print:w-full print:block min-h-[800px]">
        <div className="bg-white w-full max-w-[800px] shadow-lg rounded-sm p-8 md:p-12 print:shadow-none print:rounded-none print:p-0 relative min-h-[1056px] flex flex-col">
          
          <div className="flex justify-between items-start border-b-2 border-umi-blue pb-4 mb-8">
            <div className="relative h-14 w-32"><Image src="/logo-umi.png" alt="Logo UMI" fill className="object-contain object-left" priority /></div>
            <div className="text-right text-[10px] text-zinc-600">
              <p className="font-bold text-umi-blue text-xs">UNIDAD MÉDICA INTERDISCIPLINARIA</p>
              <p>Clínica de Fisioterapia, Rehabilitación y Medicina Física</p>
              <p>Av. Paulino N. Martí #1206, esq. Pozo Blanco, Ags.</p>
              <p className="mt-2 font-bold text-zinc-800">Fecha: {fechaHoy}</p>
            </div>
          </div>

          {pacienteSeleccionado && (
            <div className="mb-8 text-sm text-zinc-700 space-y-1">
              <p><span className="font-bold">Paciente:</span> {pacienteSeleccionado.nombre_completo}</p>
              <p><span className="font-bold">Folio:</span> {pacienteSeleccionado.folio} &nbsp;&nbsp;|&nbsp;&nbsp; <span className="font-bold">Edad:</span> {pacienteSeleccionado.edad} años</p>
            </div>
          )}

          <h2 className="text-center font-black text-lg uppercase tracking-widest text-zinc-900 mb-8 border-b border-zinc-200 pb-2">
            {tipoDocumento}
          </h2>

          <div className="text-zinc-800 text-sm leading-loose whitespace-pre-wrap flex-1 text-justify">
            {contenido || <span className="text-zinc-300 italic">El contenido del documento aparecerá aquí...</span>}
          </div>

          {/* FIRMA AL CALCE */}
          <div className="mt-16 pt-8 flex justify-center">
            <div className="text-center w-72">
              <div className="border-b-2 border-zinc-800 pb-2 mb-2 h-24 flex items-end justify-center">
                {fisioActual?.firma_digital ? (
                  <img src={fisioActual.firma_digital} alt="Firma" className="max-h-full max-w-full object-contain mix-blend-multiply" />
                ) : (
                  <span className="text-zinc-300 italic text-xs mb-2">Firma Digital Ausente</span>
                )}
              </div>
              <p className="font-black text-zinc-900 text-sm uppercase">{fisioActual?.nombre_completo || "Fisioterapeuta"}</p>
              <p className="text-[11px] text-zinc-600 font-bold">{fisioActual?.rol || "Fisioterapeuta Tratante"}</p>
              <p className="text-[11px] text-zinc-500">Cédula Prof: {fisioActual?.cedula || "N/A"}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}