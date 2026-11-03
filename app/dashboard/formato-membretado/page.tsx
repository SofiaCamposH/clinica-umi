import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { FormatoMembretado } from "@/components/clinica/FormatoMembretado";

export default async function FormatoMembretadoPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: fisioActual } = await supabase
    .from("perfiles_staff")
    .select("*")
    .eq("email", user.email)
    .single();

  const { data: pacientes } = await supabase
    .from("pacientes")
    .select("id, nombre_completo, folio, edad, genero")
    .order("nombre_completo", { ascending: true });

  return (
    <div className="flex flex-col h-full bg-zinc-50/50 print:bg-white print:h-auto">
      <div className="p-6 pb-2 print:hidden">
        <h1 className="text-2xl font-bold text-umi-blue">Formato Médico Membretado</h1>
        <p className="text-sm text-zinc-500">Generador de constancias, justificantes y recetas de formato libre.</p>
      </div>
      <div className="flex-1 p-6 pt-2">
        <FormatoMembretado pacientes={pacientes || []} fisioActual={fisioActual} />
      </div>
    </div>
  );
}