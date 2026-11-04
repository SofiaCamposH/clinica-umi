"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";

export default function ActualizarPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: "exito" | "error" } | null>(null);

  const handleActualizar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMensaje(null);

    const { error } = await supabase.auth.updateUser({
      password: password
    });

    if (error) {
      setMensaje({ texto: error.message, tipo: "error" });
      setIsLoading(false);
    } else {
      setMensaje({ texto: "Contraseña actualizada correctamente. Redirigiendo...", tipo: "exito" });
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-zinc-200">
        <div className="flex justify-center mb-6 relative h-12 w-32 mx-auto">
          <Image src="/logo-umi.png" alt="Logo UMI" fill className="object-contain" priority />
        </div>
        
        <h1 className="text-xl font-bold text-center text-umi-blue mb-2">Crear Nueva Contraseña</h1>
        <p className="text-sm text-center text-zinc-500 mb-6">Ingresa tu nueva contraseña para acceder al sistema.</p>

        <form onSubmit={handleActualizar} className="space-y-4">
          <div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input type="password" required minLength={6} placeholder="Nueva contraseña" value={password} onChange={e => setPassword(e.target.value)} className="pl-9 bg-zinc-50 h-11" />
            </div>
          </div>

          {mensaje && (
            <div className={`p-3 rounded-lg text-xs font-medium ${mensaje.tipo === "exito" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
              {mensaje.texto}
            </div>
          )}

          <Button type="submit" disabled={isLoading || password.length < 6} className="w-full bg-umi-blue hover:bg-indigo-900 text-white h-11">
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Guardar Contraseña"}
          </Button>
        </form>
      </div>
    </div>
  );
}