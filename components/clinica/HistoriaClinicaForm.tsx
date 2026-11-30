"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, Eraser, Printer, CheckCircle2, Plus, X, Loader2, Edit, Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import SignatureCanvas from "react-signature-canvas";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

const AHF_LIST = ["Cáncer", "Hipertensión / Cardiopatías", "Diabetes / Metabólicas", "Artritis", "Lupus", "Hiper / Hipotiroidismo", "Asma / Respiratorias / EPOC", "Distrofia", "Esclerosis Múltiple / ELA", "Parkinson", "Marfan", "Steinert", "Huntington"];
const APP_LIST = ["Cirugías", "Fracturas", "Esguinces", "Desgarres", "Luxaciones", "Enf. Crónico Degenerativas", "Alergias", "Transfusiones"];
const ESCALAS_LIST = ["EVA", "Daniels", "Braden", "Tampa Scale", "Barthel", "FIM", "SF-36", "Pruebas de Esfuerzo", "Caminata 6 min", "RM", "Escala de Berg", "Tinetti", "Ashworth", "Campbell", "Tardieu", "Denver"];

type ItemDinamico = { nombre: string; valor: string };

export function HistoriaClinicaForm({ paciente, fisioActual, folioSugerido }: { paciente: any; fisioActual: any; folioSugerido?: string }) {
  const supabase = createClient();
  const router = useRouter();
  const sigPadPaciente = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const limpiarFirmaPaciente = () => sigPadPaciente.current?.clear();

  const [pacienteId, setPacienteId] = useState<string | null>(paciente?.id || null);
  const [nombrePaciente, setNombrePaciente] = useState<string>(paciente?.nombre_completo || "");
  const [fechaHoy, setFechaHoy] = useState("");
  const [folioAuto, setFolioAuto] = useState("");
  const [pin, setPin] = useState("");
  const [fisioFirmado, setFisioFirmado] = useState(false);
  const [errorPin, setErrorPin] = useState(false);
  
  const [isGuardando, setIsGuardando] = useState(false);
  const [isGuardado, setIsGuardado] = useState(false);
  const [isEliminando, setIsEliminando] = useState(false);

  const [fotoPaciente, setFotoPaciente] = useState<string>("");
  const [fechaNacimiento, setFechaNacimiento] = useState<string>("");
  const [edad, setEdad] = useState<string>("");

  const [ahfItems, setAhfItems] = useState<ItemDinamico[]>([]);
  const [appItems, setAppItems] = useState<ItemDinamico[]>([]);
  const [escalaItems, setEscalaItems] = useState<ItemDinamico[]>([]);
  const [ahfSelect, setAhfSelect] = useState("");
  const [appSelect, setAppSelect] = useState("");
  const [escalaSelect, setEscalaSelect] = useState("");
  const [ahfOtro, setAhfOtro] = useState("");
  const [appOtro, setAppOtro] = useState("");
  const [escalaOtro, setEscalaOtro] = useState("");

  const hc = paciente?.historia_clinica || {};

  // Oculta los textos de ejemplo cuando la historia ya está guardada
  const ph = (texto: string) => (isGuardado ? "" : texto);

  useEffect(() => {
    const hoy = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' });
    setFechaHoy(hoy);
    setPacienteId(paciente?.id || null);
    setNombrePaciente(paciente?.nombre_completo || "");
    
    // OBTENER EL FOLIO CONSECUTIVO REAL AL CARGAR LA PANTALLA
    if (!paciente?.folio || paciente.folio.includes("generará")) {
      const obtenerFolioVisual = async () => {
        const { data } = await supabase
          .from('pacientes')
          .select('folio')
          .order('folio', { ascending: false })
          .limit(1);

        if (data && data.length > 0 && data[0].folio) {
          const numeroStr = data[0].folio.replace(/\D/g, "");
          if (numeroStr) {
            const sigNum = parseInt(numeroStr, 10) + 1;
            setFolioAuto(`PAC-${sigNum.toString().padStart(4, '0')}`);
            return;
          }
        }
        setFolioAuto("PAC-0001");
      };
      obtenerFolioVisual();
    } else {
      setFolioAuto(paciente.folio);
    }

    if (paciente?.edad !== undefined && paciente?.edad !== null) {
      setEdad(String(paciente.edad));
    } else if (hc.edad) {
      setEdad(String(hc.edad));
    }

    if (paciente?.historia_clinica) {
      setAhfItems(hc.antecedentes_familiares || []);
      setAppItems(hc.antecedentes_personales || []);
      setEscalaItems(hc.escalas_aplicadas || []);
      setFotoPaciente(hc.foto_paciente || "");
      setFechaNacimiento(hc.fecha_nacimiento || "");
      setIsGuardado(true);
      setFisioFirmado(true); 
    }
  }, [paciente]);

  const handleFechaNacimientoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nuevaFecha = e.target.value;
    setFechaNacimiento(nuevaFecha);

    if (!nuevaFecha) return;
    const [anio, mes, dia] = nuevaFecha.split("-").map(Number);
    if (!anio || !mes || !dia) return;

    const hoy = new Date();
    let edadCalculada = hoy.getFullYear() - anio;
    const diffMes = (hoy.getMonth() + 1) - mes;
    if (diffMes < 0 || (diffMes === 0 && hoy.getDate() < dia)) {
      edadCalculada--;
    }
    if (edadCalculada >= 0) {
      setEdad(String(edadCalculada));
    }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 300;
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        setFotoPaciente(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleQuitarFoto = () => {
    setFotoPaciente("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const agregarAhf = () => {
    const nombreFinal = ahfSelect === "Otro" ? ahfOtro.trim() : ahfSelect;
    if (nombreFinal && !ahfItems.some(x => x.nombre.toLowerCase() === nombreFinal.toLowerCase())) {
      setAhfItems([...ahfItems, { nombre: nombreFinal, valor: "" }]);
      setAhfSelect("");
      setAhfOtro("");
    }
  };
  const updateAhf = (nombre: string, valor: string) => setAhfItems(ahfItems.map(x => x.nombre === nombre ? {...x, valor} : x));
  
  const agregarApp = () => {
    const nombreFinal = appSelect === "Otro" ? appOtro.trim() : appSelect;
    if (nombreFinal && !appItems.some(x => x.nombre.toLowerCase() === nombreFinal.toLowerCase())) {
      setAppItems([...appItems, { nombre: nombreFinal, valor: "" }]);
      setAppSelect("");
      setAppOtro("");
    }
  };
  const updateApp = (nombre: string, valor: string) => setAppItems(appItems.map(x => x.nombre === nombre ? {...x, valor} : x));

  const agregarEscala = () => {
    const nombreFinal = escalaSelect === "Otro" ? escalaOtro.trim() : escalaSelect;
    if (nombreFinal && !escalaItems.some(x => x.nombre.toLowerCase() === nombreFinal.toLowerCase())) {
      setEscalaItems([...escalaItems, { nombre: nombreFinal, valor: nombreFinal === "EVA" ? "0" : "" }]);
      setEscalaSelect("");
      setEscalaOtro("");
    }
  };
  const updateEscala = (nombre: string, valor: string) => setEscalaItems(escalaItems.map(x => x.nombre === nombre ? {...x, valor} : x));

  const handleFirmaFisio = () => {
    if (!fisioActual || !fisioActual.pin_firma) {
      alert("⚠️ No se pudo cargar tu NIP de seguridad desde Supabase. Intenta recargar la página.");
      return;
    }
    const pinIngresado = String(pin).trim();
    const pinGuardado = String(fisioActual.pin_firma).trim();

    if (pinIngresado === pinGuardado) { 
      setFisioFirmado(true); 
      setErrorPin(false); 
    } else { 
      setErrorPin(true); 
      setPin(""); 
    }
  };

  const handleGuardar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fisioFirmado) { alert("El fisioterapeuta debe firmar con su PIN antes de guardar."); return; }
    
    setIsGuardando(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const historiaJson = {
      ...data,
      nombre_completo: nombrePaciente,
      fecha_nacimiento: fechaNacimiento || null,
      edad: edad,
      foto_paciente: fotoPaciente || null,
      antecedentes_familiares: ahfItems,
      antecedentes_personales: appItems,
      escalas_aplicadas: escalaItems,
      fecha_elaboracion: hc.fecha_elaboracion || fechaHoy,
      elaborado_por: fisioActual?.nombre_completo,
      cedula_responsable: fisioActual?.cedula
    };

    if (pacienteId) {
      const { error } = await supabase
        .from('pacientes')
        .update({
          nombre_completo: nombrePaciente,
          edad: parseInt(edad, 10) || 0,
          genero: data.genero,
          telefono: data.telefono,
          historia_clinica: historiaJson
        })
        .eq('id', pacienteId);
      if (error) alert("Error al guardar: " + error.message);
      else setIsGuardado(true);
    } else {
      // DOBLE SEGURIDAD: Volver a calcular al momento de guardar (evita choques si 2 fisios guardan al mismo tiempo)
      const { data: maxFolioData } = await supabase
        .from('pacientes')
        .select('folio')
        .order('folio', { ascending: false })
        .limit(1);

      let folioSeguro = folioAuto;
      if (maxFolioData && maxFolioData.length > 0 && maxFolioData[0].folio) {
        const ultimoFolio = maxFolioData[0].folio; 
        const numeroStr = ultimoFolio.replace(/\D/g, ""); 
        if (numeroStr) {
          const sigNum = parseInt(numeroStr, 10) + 1;
          folioSeguro = `PAC-${sigNum.toString().padStart(4, '0')}`;
        }
      }

      const { data: nuevoPaciente, error } = await supabase
        .from('pacientes')
        .insert([{
          folio: folioSeguro,
          nombre_completo: nombrePaciente,
          edad: parseInt(edad, 10) || 0,
          genero: data.genero,
          telefono: data.telefono,
          estatus_clinico: 'En valoración',
          historia_clinica: historiaJson
        }])
        .select('id')
        .single();
      
      if (error) alert("Error al guardar: " + error.message);
      else {
        if (nuevoPaciente?.id) setPacienteId(nuevoPaciente.id);
        setFolioAuto(folioSeguro);
        setIsGuardado(true);
      }
    }
    setIsGuardando(false);
  };

  const handleEliminar = async () => {
    if (!pacienteId) return;

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar el expediente ${folioAuto} (${nombrePaciente || "Paciente"})?\n\nEsta acción eliminará permanentemente su historia clínica y sus registros asociados.`
    );
    if (!confirmar) return;

    setIsEliminando(true);
    const { error } = await supabase.from('pacientes').delete().eq('id', pacienteId);

    if (error) {
      alert("Error al eliminar el expediente: " + error.message);
      setIsEliminando(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  const handlePrint = () => window.print();

  const fechaNacimientoFormateada = fechaNacimiento
    ? fechaNacimiento.split("-").reverse().join("/")
    : "";

  const printInputStyle = "print:border-b print:border-x-0 print:border-t-0 print:border-zinc-300 print:bg-transparent print:p-0 print:h-auto print:text-[11px] print:font-medium disabled:opacity-100 print:rounded-none print:text-zinc-900";
  const printLabelStyle = "print:text-[9px] print:text-zinc-500 print:mb-0";
  const printSectionStyle = "bg-white p-6 rounded-xl border border-zinc-200 shadow-sm print:p-0 print:border-none print:shadow-none print:mb-4 print:break-inside-avoid";

  return (
    <form onSubmit={handleGuardar} className="space-y-8 pb-10 bg-white print:m-0 print:p-0 print:space-y-4">
      
      <div className="hidden print:flex flex-col items-center justify-center border-b-2 border-umi-blue pb-3 mb-2">
        <div className="flex justify-between items-center w-full">
          <div className="relative h-12 w-28"><Image src="/logo-umi.png" alt="Logo UMI" fill className="object-contain object-left" priority /></div>
          <div className="text-right text-[9px] text-zinc-600">
            <p className="font-bold text-umi-blue text-[11px]">UNIDAD MÉDICA INTERDISCIPLINARIA</p>
            <p>Clínica de Fisioterapia, Rehabilitación y Medicina Física</p>
            <p>Av. Paulino N. Martí #1206, esq. Pozo Blanco, 20126 Aguascalientes, Ags.</p>
          </div>
        </div>
        <h1 className="text-xs font-bold mt-2 uppercase text-center bg-zinc-100 w-full py-1 text-umi-blue">Historia Clínica Fisioterapéutica</h1>
      </div>

      <div className={printSectionStyle}>
        <div className="mb-8 bg-umi-blue/5 p-6 rounded-xl border border-umi-blue/10 print:bg-transparent print:p-0 print:border-none print:mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-3 print:space-y-1">
            <div>
              <Label className={`text-umi-blue font-bold uppercase tracking-wider text-sm mb-2 block print:text-[10px] print:mb-0`}>Nombre Completo del Paciente</Label>
              <Input 
                name="nombre_completo" required disabled={isGuardado} value={nombrePaciente} onChange={e => setNombrePaciente(e.target.value)} placeholder={ph("Ej. Ana Pérez Gómez")}
                className="text-3xl font-black text-zinc-900 border-none bg-transparent shadow-none px-0 h-14 focus-visible:ring-0 placeholder:text-zinc-300 print:text-lg print:font-bold print:text-black print:h-auto print:border-b print:border-zinc-300 print:rounded-none disabled:opacity-100" 
              />
            </div>

            <div className="max-w-[220px] print:max-w-[180px]">
              <Label className={`text-xs font-semibold text-zinc-600 mb-1 block ${printLabelStyle}`}>Fecha de Nacimiento</Label>
              {isGuardado ? (
                <Input
                  readOnly
                  value={fechaNacimientoFormateada}
                  className="h-9 bg-white text-sm disabled:opacity-100 print:hidden"
                />
              ) : (
                <Input
                  type="date"
                  name="fecha_nacimiento"
                  value={fechaNacimiento}
                  onChange={handleFechaNacimientoChange}
                  className="h-9 bg-white text-sm print:hidden"
                />
              )}
              <span className="hidden print:block text-[11px] font-medium text-zinc-900 border-b border-zinc-300 min-h-[16px]">
                {fechaNacimientoFormateada}
              </span>
            </div>
          </div>

          {(fotoPaciente || !isGuardado) && (
            <div className={`shrink-0 ${!fotoPaciente ? "print:hidden" : ""}`}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFotoChange}
                className="hidden"
              />
              {fotoPaciente ? (
                <div className="relative">
                  <img
                    src={fotoPaciente}
                    alt="Foto del paciente"
                    onClick={() => !isGuardado && fileInputRef.current?.click()}
                    className={`w-24 h-24 rounded-xl object-cover border-2 border-white shadow-sm print:w-14 print:h-14 print:rounded-md print:border print:border-zinc-300 print:shadow-none ${!isGuardado ? "cursor-pointer hover:opacity-90" : ""}`}
                    title={!isGuardado ? "Clic para cambiar foto" : "Foto del paciente"}
                  />
                  {!isGuardado && (
                    <button
                      type="button"
                      onClick={handleQuitarFoto}
                      title="Quitar foto"
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md print:hidden"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ) : (
                !isGuardado && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 border-dashed border-umi-blue/30 bg-white/70 hover:bg-white hover:border-umi-blue text-umi-blue/70 hover:text-umi-blue transition-colors print:hidden"
                    title="Agregar foto del paciente (opcional)"
                  >
                    <Camera className="h-5 w-5 mb-1" />
                    <span className="text-[10px] font-semibold leading-tight text-center px-1">Foto<br />(opcional)</span>
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 print:grid-cols-4 gap-4 print:gap-2">
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Folio</Label><Input readOnly value={folioAuto} className={`bg-zinc-50 font-bold text-umi-blue h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Fecha de Elaboración</Label><Input readOnly value={hc.fecha_elaboracion || fechaHoy} className={`bg-zinc-50 h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Edad</Label><Input name="edad" disabled={isGuardado} value={edad} onChange={e => setEdad(e.target.value)} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Sexo</Label><Input name="genero" disabled={isGuardado} defaultValue={paciente?.genero} className={`h-9 ${printInputStyle}`} /></div>

          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Ocupación</Label><Input name="ocupacion" disabled={isGuardado} defaultValue={hc.ocupacion} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Estado Civil</Label><Input name="estado_civil" disabled={isGuardado} defaultValue={hc.estado_civil} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Teléfono</Label><Input name="telefono" disabled={isGuardado} defaultValue={paciente?.telefono} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Correo</Label><Input name="correo" disabled={isGuardado} defaultValue={hc.correo} className={`h-9 ${printInputStyle}`} /></div>

          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>No. Seguridad Social</Label><Input name="nss" disabled={isGuardado} defaultValue={hc.nss} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 md:col-span-2 print:col-span-2 print:space-y-0"><Label className={printLabelStyle}>Contacto de Emergencia (Nombre y Tel)</Label><Input name="contacto_emergencia" disabled={isGuardado} defaultValue={hc.contacto_emergencia} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Señas Distintivas</Label><Input name="senas_distintivas" disabled={isGuardado} defaultValue={hc.senas_distintivas} className={`h-9 ${printInputStyle}`} /></div>

          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Tipo de Sangre</Label><Input name="tipo_sangre" disabled={isGuardado} defaultValue={hc.tipo_sangre} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Alergias</Label><Input name="alergias" disabled={isGuardado} defaultValue={hc.alergias} className={`h-9 border-red-200 focus-visible:ring-red-500 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Religión</Label><Input name="religion" disabled={isGuardado} defaultValue={hc.religion} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Servicio</Label><Input name="servicio" disabled={isGuardado} defaultValue={hc.servicio} className={`h-9 ${printInputStyle}`} /></div>

          <div className="space-y-2 md:col-span-2 print:col-span-2 print:space-y-0"><Label className={printLabelStyle}>Originario/Domicilio</Label><Input name="domicilio" disabled={isGuardado} defaultValue={hc.domicilio} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Referido de</Label><Input name="referido" disabled={isGuardado} defaultValue={hc.referido} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Escolaridad</Label><Input name="escolaridad" disabled={isGuardado} defaultValue={hc.escolaridad} className={`h-9 ${printInputStyle}`} /></div>

          <div className="space-y-2 print:space-y-0"><Label className={printLabelStyle}>Tipo de Interrogatorio</Label><Input name="tipo_interrogatorio" disabled={isGuardado} defaultValue={hc.tipo_interrogatorio} placeholder={ph("Directo / Indirecto")} className={`h-9 ${printInputStyle}`} /></div>
          <div className="space-y-2 md:col-span-3 print:col-span-3 print:space-y-0"><Label className={printLabelStyle}>Dx. Médico de Envío</Label><Input name="dx_medico" disabled={isGuardado} defaultValue={hc.dx_medico} className={`h-9 ${printInputStyle}`} /></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-6 print:gap-4">
        <div className={printSectionStyle}>
          <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">2. Antecedentes Heredofamiliares</h2>
          {!isGuardado && (
            <div className="space-y-2 mb-4 print:hidden">
              <div className="flex gap-2">
                <select value={ahfSelect} onChange={e => { setAhfSelect(e.target.value); if (e.target.value !== "Otro") setAhfOtro(""); }} className="flex-1 rounded-md border border-zinc-200 px-3 py-1 text-sm bg-white">
                  <option value="">Seleccionar padecimiento...</option>
                  {AHF_LIST.filter(i => !ahfItems.some(x => x.nombre === i)).map(i => <option key={i} value={i}>{i}</option>)}
                  <option value="Otro">Otro (especificar)...</option>
                </select>
                <Button type="button" onClick={agregarAhf} variant="outline" size="sm" className="shrink-0"><Plus className="h-4 w-4 mr-1"/> Añadir</Button>
              </div>
              {ahfSelect === "Otro" && (
                <Input
                  value={ahfOtro}
                  onChange={e => setAhfOtro(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); agregarAhf(); } }}
                  placeholder="Especifica el padecimiento y da clic en Añadir..."
                  className="h-8 text-xs"
                />
              )}
            </div>
          )}
          <div className="space-y-2 print:space-y-1">
            {ahfItems.map((item) => (
              <div key={item.nombre} className="flex gap-2 items-center">
                <Label className="w-1/3 text-xs font-semibold print:text-[10px]">{item.nombre}</Label>
                <Input disabled={isGuardado} placeholder={ph("Parentesco...")} value={item.valor} onChange={e => updateAhf(item.nombre, e.target.value)} className={`flex-1 h-8 text-xs ${printInputStyle}`} />
                {!isGuardado && <Button type="button" onClick={() => setAhfItems(ahfItems.filter(x => x.nombre !== item.nombre))} variant="ghost" size="icon" className="h-8 w-8 text-red-500 print:hidden"><X className="h-4 w-4"/></Button>}
              </div>
            ))}
          </div>
        </div>

        <div className={printSectionStyle}>
          <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">3. Personales Patológicos</h2>
          {!isGuardado && (
            <div className="space-y-2 mb-4 print:hidden">
              <div className="flex gap-2">
                <select value={appSelect} onChange={e => { setAppSelect(e.target.value); if (e.target.value !== "Otro") setAppOtro(""); }} className="flex-1 rounded-md border border-zinc-200 px-3 py-1 text-sm bg-white">
                  <option value="">Seleccionar padecimiento...</option>
                  {APP_LIST.filter(i => !appItems.some(x => x.nombre === i)).map(i => <option key={i} value={i}>{i}</option>)}
                  <option value="Otro">Otro (especificar)...</option>
                </select>
                <Button type="button" onClick={agregarApp} variant="outline" size="sm" className="shrink-0"><Plus className="h-4 w-4 mr-1"/> Añadir</Button>
              </div>
              {appSelect === "Otro" && (
                <Input
                  value={appOtro}
                  onChange={e => setAppOtro(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); agregarApp(); } }}
                  placeholder="Especifica el padecimiento y da clic en Añadir..."
                  className="h-8 text-xs"
                />
              )}
            </div>
          )}
          <div className="space-y-2 print:space-y-1">
            {appItems.map((item) => (
              <div key={item.nombre} className="flex gap-2 items-center">
                <Label className="w-1/3 text-xs font-semibold print:text-[10px]">{item.nombre}</Label>
                <Input disabled={isGuardado} placeholder={ph("Detalles...")} value={item.valor} onChange={e => updateApp(item.nombre, e.target.value)} className={`flex-1 h-8 text-xs ${printInputStyle}`} />
                {!isGuardado && <Button type="button" onClick={() => setAppItems(appItems.filter(x => x.nombre !== item.nombre))} variant="ghost" size="icon" className="h-8 w-8 text-red-500 print:hidden"><X className="h-4 w-4"/></Button>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={printSectionStyle}>
        <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">4. Personales No Patológicos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-4 print:gap-2">
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>¿Fumas? (Cant/Día)</Label><Input name="apnp_fuma" disabled={isGuardado} defaultValue={hc.apnp_fuma} placeholder={ph("Ej. Sí, 5 al día")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>¿Tomas alcohol? (Frecuencia)</Label><Input name="apnp_alcohol" disabled={isGuardado} defaultValue={hc.apnp_alcohol} placeholder={ph("Ej. Fines de semana")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Otras sustancias (Frecuencia)</Label><Input name="apnp_sustancias" disabled={isGuardado} defaultValue={hc.apnp_sustancias} className={`h-9 text-sm ${printInputStyle}`} /></div>
          
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Horas de sueño constante</Label><Input name="apnp_sueno" disabled={isGuardado} defaultValue={hc.apnp_sueno} placeholder={ph("Horas")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>¿Ejercicio/Deporte? (Cuál y Frec)</Label><Input name="apnp_deporte" disabled={isGuardado} defaultValue={hc.apnp_deporte} placeholder={ph("Ej. Gym 3x semana")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Vacunas recientes</Label><Input name="apnp_vacunas" disabled={isGuardado} defaultValue={hc.apnp_vacunas} className={`h-9 text-sm ${printInputStyle}`} /></div>
          
          <div className="space-y-1 md:col-span-2 print:col-span-2 print:space-y-0"><Label className={printLabelStyle}>Comidas al día y listado cotidiano</Label><Input name="apnp_comidas" disabled={isGuardado} defaultValue={hc.apnp_comidas} placeholder={ph("Ej. 3 veces. Huevos, pollo...")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Medicamentos/Suplementos</Label><Input name="apnp_medicamentos" disabled={isGuardado} defaultValue={hc.apnp_medicamentos} className={`h-9 text-sm ${printInputStyle}`} /></div>
          
          <div className="space-y-1 md:col-span-3 print:col-span-3 print:space-y-0"><Label className={printLabelStyle}>Vivienda y Servicios (Luz, agua, gas, internet)</Label><Input name="apnp_vivienda" disabled={isGuardado} defaultValue={hc.apnp_vivienda} placeholder={ph("Cuenta con todos los servicios...")} className={`h-9 text-sm ${printInputStyle}`} /></div>
        </div>
      </div>

      <div className={printSectionStyle}>
        <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">5. Padecimiento Actual e Interrogatorio por Sistemas</h2>
        <div className="space-y-4 print:space-y-2">
          <div className="space-y-1 print:space-y-0">
            <Label className={printLabelStyle}>Padecimiento Actual</Label>
            <Textarea name="padecimiento_actual" disabled={isGuardado} defaultValue={hc.padecimiento_actual} rows={3} className={`text-sm ${printInputStyle}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 print:gap-2">
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Gastrointestinal (dolor, reflujo, colitis...)</Label><Input name="sist_gastro" disabled={isGuardado} defaultValue={hc.sist_gastro} className={`h-9 text-sm ${printInputStyle}`} /></div>
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Respiratorios (vías superiores, inferiores...)</Label><Input name="sist_resp" disabled={isGuardado} defaultValue={hc.sist_resp} className={`h-9 text-sm ${printInputStyle}`} /></div>
            
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Nefrourinarios (dolor, color, dificultad...)</Label><Input name="sist_nefro" disabled={isGuardado} defaultValue={hc.sist_nefro} className={`h-9 text-sm ${printInputStyle}`} /></div>
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Circulatorios (pesadez, hinchazón, úlceras...)</Label><Input name="sist_circ" disabled={isGuardado} defaultValue={hc.sist_circ} className={`h-9 text-sm ${printInputStyle}`} /></div>
            
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Neurológico (sensibilidad, fuerza...)</Label><Input name="sist_neuro" disabled={isGuardado} defaultValue={hc.sist_neuro} className={`h-9 text-sm ${printInputStyle}`} /></div>
            <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Muscular (dolor, debilidad...)</Label><Input name="sist_mus" disabled={isGuardado} defaultValue={hc.sist_mus} className={`h-9 text-sm ${printInputStyle}`} /></div>
            
            <div className="space-y-1 md:col-span-2 print:col-span-2 print:space-y-0"><Label className={printLabelStyle}>Ósteoarticular (sonido, restricción...)</Label><Input name="sist_osteo" disabled={isGuardado} defaultValue={hc.sist_osteo} className={`h-9 text-sm ${printInputStyle}`} /></div>
          </div>
        </div>
      </div>

      <div className={printSectionStyle}>
        <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">6. Exploración Física y Pruebas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 print:grid-cols-4 gap-4 print:gap-2 mb-6 print:mb-2">
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Tensión Arterial</Label><Input name="signos_ta" disabled={isGuardado} defaultValue={hc.signos_ta} placeholder={ph("120/80")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Frec. Cardiaca</Label><Input name="signos_fc" disabled={isGuardado} defaultValue={hc.signos_fc} placeholder={ph("lpm")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Frec. Respiratoria</Label><Input name="signos_fr" disabled={isGuardado} defaultValue={hc.signos_fr} placeholder={ph("rpm")} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Temp/SpO2</Label><Input name="signos_temp" disabled={isGuardado} defaultValue={hc.signos_temp} placeholder={ph("°C / %")} className={`h-9 text-sm ${printInputStyle}`} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-4 print:gap-2 mb-6 print:mb-2">
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Examen Manual Muscular</Label><Input name="examen_muscular" disabled={isGuardado} defaultValue={hc.examen_muscular} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Goniometría</Label><Input name="goniometria" disabled={isGuardado} defaultValue={hc.goniometria} className={`h-9 text-sm ${printInputStyle}`} /></div>
          <div className="space-y-1 print:space-y-0"><Label className={printLabelStyle}>Antropometría</Label><Input name="antropometria" disabled={isGuardado} defaultValue={hc.antropometria} className={`h-9 text-sm ${printInputStyle}`} /></div>
        </div>

        <Label className="text-xs text-zinc-500 font-bold block mb-2 print:text-[10px] print:mb-1">Escalas Aplicadas</Label>
        {!isGuardado && (
          <div className="space-y-2 mb-4 max-w-md print:hidden">
            <div className="flex gap-2">
              <select value={escalaSelect} onChange={e => { setEscalaSelect(e.target.value); if (e.target.value !== "Otro") setEscalaOtro(""); }} className="flex-1 rounded-md border border-zinc-200 px-3 py-1 text-sm bg-white">
                <option value="">Añadir escala...</option>
                {ESCALAS_LIST.filter(i => !escalaItems.some(x => x.nombre === i)).map(i => <option key={i} value={i}>{i}</option>)}
                <option value="Otro">Otro (especificar)...</option>
              </select>
              <Button type="button" onClick={agregarEscala} variant="outline" size="sm" className="shrink-0"><Plus className="h-4 w-4 mr-1"/> Añadir</Button>
            </div>
            {escalaSelect === "Otro" && (
              <Input
                value={escalaOtro}
                onChange={e => setEscalaOtro(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); agregarEscala(); } }}
                placeholder="Especifica el nombre de la escala y da clic en Añadir..."
                className="h-8 text-xs"
              />
            )}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-4 print:gap-2">
          {escalaItems.map((item) => (
             <div key={item.nombre} className="flex items-center gap-2 bg-zinc-50 px-3 py-2 rounded-lg border border-zinc-100 print:bg-transparent print:border-none print:p-0">
               <Label className="w-1/3 text-xs font-bold text-zinc-700 print:text-[10px]">{item.nombre}</Label>
               {item.nombre === "EVA" ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input type="range" min="0" max="10" disabled={isGuardado} value={item.valor} onChange={e => updateEscala(item.nombre, e.target.value)} className="w-full print:hidden" />
                    <span className="font-bold text-orange-500 text-xs w-6 print:text-[10px]">{item.valor}/10</span>
                  </div>
               ) : (
                  <Input disabled={isGuardado} placeholder={ph("Puntaje/resultado...")} value={item.valor} onChange={e => updateEscala(item.nombre, e.target.value)} className={`flex-1 h-7 text-xs ${printInputStyle}`} />
               )}
               {!isGuardado && <Button type="button" onClick={() => setEscalaItems(escalaItems.filter(x => x.nombre !== item.nombre))} variant="ghost" size="icon" className="h-6 w-6 text-red-400 print:hidden"><X className="h-3 w-3"/></Button>}
             </div>
          ))}
        </div>
      </div>

      <div className={printSectionStyle}>
        <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-4 print:text-xs print:mb-2 print:pb-1">7. Diagnóstico y Tratamiento</h2>
        <div className="space-y-4 print:space-y-2">
          <div className="space-y-1 print:space-y-0">
            <Label className={printLabelStyle}>Resultados previos o actuales de estudios</Label>
            <Input name="estudios_previos" disabled={isGuardado} defaultValue={hc.estudios_previos} className={`h-9 text-sm ${printInputStyle}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 print:gap-2">
            <div className="space-y-1 print:space-y-0">
              <Label className={printLabelStyle}>Terapéutica: Medicamento (Vía, Dosis, Frec)</Label>
              <Input name="tx_medicamento" disabled={isGuardado} defaultValue={hc.tx_medicamento} className={`h-9 text-sm ${printInputStyle}`} />
            </div>
            <div className="space-y-1 print:space-y-0">
              <Label className={printLabelStyle}>Terapéutica: Fisioterapia (Técnica, Dosis, Frec)</Label>
              <Input name="tx_fisioterapia" disabled={isGuardado} defaultValue={hc.tx_fisioterapia} className={`h-9 text-sm ${printInputStyle}`} />
            </div>
          </div>
          <div className="space-y-1 print:space-y-0">
            <Label className={printLabelStyle}>Diagnóstico Funcional/Problemas Clínicos</Label>
            <Input name="dx_funcional" disabled={isGuardado} defaultValue={hc.dx_funcional} className={`h-9 text-sm ${printInputStyle}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-4 print:gap-2">
            <div className="space-y-1 print:space-y-0">
              <Label className={printLabelStyle}>Estructura corporal y función vs déficit</Label>
              <Textarea name="dx_estructura" disabled={isGuardado} defaultValue={hc.dx_estructura} rows={2} className={`text-sm ${printInputStyle}`} />
            </div>
            <div className="space-y-1 print:space-y-0">
              <Label className={printLabelStyle}>Actividad vs limitación en actividad</Label>
              <Textarea name="dx_actividad" disabled={isGuardado} defaultValue={hc.dx_actividad} rows={2} className={`text-sm ${printInputStyle}`} />
            </div>
            <div className="space-y-1 print:space-y-0">
              <Label className={printLabelStyle}>Participación vs restricción en participación</Label>
              <Textarea name="dx_participacion" disabled={isGuardado} defaultValue={hc.dx_participacion} rows={2} className={`text-sm ${printInputStyle}`} />
            </div>
          </div>
          <div className="space-y-1 border-t border-zinc-100 pt-4 mt-2 print:border-none print:pt-0 print:mt-1">
            <Label className={`font-bold ${printLabelStyle}`}>Pronóstico y Plan de Tratamiento</Label>
            <Textarea name="pronostico_plan" disabled={isGuardado} defaultValue={hc.pronostico_plan} rows={3} className={`text-sm ${printInputStyle}`} />
          </div>
        </div>
      </div>

      <div className={printSectionStyle}>
        <h2 className="text-lg font-bold text-umi-blue border-b pb-2 mb-6 print:text-xs print:mb-2 print:pb-1">Firmas y Autorizaciones</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-8 print:gap-4">
          <div className="flex flex-col items-center space-y-2">
            <Label className="text-xs text-zinc-500 font-bold print:text-[10px]">Firma del Paciente / Tutor</Label>
            <div className={`border border-zinc-300 bg-zinc-50 rounded-md w-full max-w-[300px] print:border-t-0 print:border-x-0 print:border-b-2 print:border-zinc-400 print:bg-transparent print:rounded-none ${isGuardado ? 'pointer-events-none' : ''}`}>
              <SignatureCanvas ref={sigPadPaciente} penColor="#0f172a" canvasProps={{className: 'w-full h-24 print:h-16'}} />
            </div>
            <p className="text-xs text-zinc-400 mt-1 uppercase print:text-[9px] print:text-zinc-600 font-bold">{nombrePaciente || (isGuardado ? "" : "NOMBRE DEL PACIENTE")}</p>
            {!isGuardado && <Button type="button" variant="ghost" size="sm" onClick={limpiarFirmaPaciente} className="text-red-500 h-6 text-xs p-0 print:hidden"><Eraser className="h-3 w-3 mr-1" /> Limpiar firma</Button>}
          </div>
          
          <div className="flex flex-col items-center space-y-2">
            <Label className="text-xs text-umi-blue font-bold print:text-[10px]">
              Fisioterapeuta Responsable
            </Label>
            {fisioFirmado ? (
              <div className="w-full max-w-[300px] bg-indigo-50/50 rounded-md flex flex-col items-center justify-center p-4 border border-indigo-100 h-24 print:bg-transparent print:border-none print:h-auto">
                {(hc.elaborado_por === fisioActual?.nombre_completo || !hc.elaborado_por) && fisioActual?.firma_digital ? (
                  <img src={fisioActual.firma_digital} alt="Firma Fisio" className="max-h-12 object-contain mix-blend-multiply opacity-90 mb-1" />
                ) : null}
                <span className="font-bold text-umi-blue text-sm print:text-xs">{hc.elaborado_por || fisioActual?.nombre_completo || "Fisioterapeuta"}</span>
                <span className="text-xs text-zinc-500 print:text-[10px]">Cédula Prof: {hc.cedula_responsable || fisioActual?.cedula || "N/A"}</span>
                <div className="flex items-center gap-1 text-[10px] text-green-600 mt-2 print:hidden">
                  <CheckCircle2 className="h-3 w-3" /> Validado criptográficamente por PIN
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[300px] border border-dashed border-zinc-300 bg-zinc-50 rounded-md flex flex-col items-center justify-center p-4 h-24 print:hidden">
                <div className="flex gap-2">
                  <Input type="password" maxLength={4} placeholder="NIP Real" className={`w-24 text-center tracking-widest h-8 text-sm ${errorPin ? "border-red-500" : ""}`} value={pin} onChange={(e) => setPin(e.target.value)}/>
                  <Button type="button" size="sm" onClick={handleFirmaFisio} className="bg-umi-blue hover:bg-indigo-900 text-white h-8 text-xs">Firmar</Button>
                </div>
                {errorPin && <p className="text-[10px] text-red-500 mt-1">NIP incorrecto.</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 border-t pt-6 print:hidden">
        {isGuardado ? (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-green-50 p-4 rounded-xl border border-green-200">
            <div className="flex items-center gap-3 text-green-800">
              <CheckCircle2 className="h-6 w-6" />
              <div><p className="font-bold text-sm">Expediente Bloqueado y Guardado</p></div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={() => setIsGuardado(false)} variant="outline" className="text-green-800 border-green-300 bg-white h-10">
                <Edit className="mr-2 h-4 w-4" /> Habilitar Edición
              </Button>
              {pacienteId && (
                <Button
                  type="button"
                  onClick={handleEliminar}
                  disabled={isEliminando}
                  variant="outline"
                  className="text-red-600 border-red-200 bg-white hover:bg-red-50 hover:text-red-700 h-10"
                >
                  {isEliminando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                  Eliminar
                </Button>
              )}
              <Button type="button" onClick={handlePrint} className="bg-white text-green-800 border-green-300 text-sm h-10 shadow-sm">
                <Printer className="mr-2 h-4 w-4" /> Imprimir / PDF
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end sticky bottom-6 z-10">
            <Button type="submit" disabled={isGuardando} className="bg-umi-blue hover:bg-indigo-900 text-white shadow-xl px-8 py-6 text-base rounded-full">
              {isGuardando ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />} Cerrar y Guardar Expediente
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}