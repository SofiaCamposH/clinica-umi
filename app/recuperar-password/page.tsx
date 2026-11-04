"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Image from "next/image";

export default function RecuperarPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: "exito" | "error" } | null>(null);

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMensaje(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/actualizar-password`,
    });

    if (error) {
      setMensaje({ texto: error.message, tipo: "error" });
    } else {
      setMensaje({ texto: "Revisa tu bandeja de entrada o spam para restablecer tu contraseña.", tipo: "exito" });
      setEmail("");
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-zinc-200">
        <div className="flex justify-center mb-6 relative h-12 w-32 mx-auto">
          <Image src="/logo-umi.png" alt="Logo UMI" fill className="object-contain" priority />
        </div>
        
        <h1 className="text-xl font-bold text-center text-umi-blue mb-2">Recuperar Contraseña</h1>
        <p className="text-sm text-center text-zinc-500 mb-6">Ingresa el correo asociado a tu cuenta para enviarte un enlace de recuperación.</p>

        <form onSubmit={handleRecuperar} className="space-y-4">
          <div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input type="email" required placeholder="correo@clinicaumi.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-9 bg-zinc-50 h-11" />
            </div>
          </div>

          {mensaje && (
            <div className={`p-3 rounded-lg text-xs font-medium ${mensaje.tipo === "exito" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
              {mensaje.texto}
            </div>
          )}

          <Button type="submit" disabled={isLoading || !email} className="w-full bg-umi-blue hover:bg-indigo-900 text-white h-11">
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar Enlace"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/login" className="text-sm text-umi-blue hover:underline font-medium flex items-center justify-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
}