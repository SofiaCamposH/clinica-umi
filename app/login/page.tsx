"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMensaje("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMensaje("Correo o contraseña incorrectos.");
      setIsLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-zinc-200">
        
        {/* LOGO UMI */}
        <div className="flex justify-center mb-6 relative h-14 w-36 mx-auto">
          <Image 
            src="/logo-umi.png" 
            alt="Logo UMI Clínica" 
            fill 
            className="object-contain" 
            priority 
          />
        </div>
        
        <h1 className="text-xl font-bold text-center text-umi-blue mb-1">Acceso al Sistema</h1>
        <p className="text-sm text-center text-zinc-500 mb-8">Expediente Clínico Electrónico</p>

        <form onSubmit={handleLogin} className="space-y-5">
          
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-500">Correo Electrónico</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input 
                type="email" 
                required 
                placeholder="usuario@clinicaumi.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="pl-9 bg-zinc-50 h-11 border-zinc-200 focus-visible:ring-umi-blue" 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-zinc-500">Contraseña</Label>
              <Link 
                href="/recuperar-password" 
                className="text-[11px] font-bold text-umi-blue hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input 
                type="password" 
                required 
                placeholder="••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="pl-9 bg-zinc-50 h-11 border-zinc-200 focus-visible:ring-umi-blue" 
              />
            </div>
          </div>

          {errorMensaje && (
            <div className="flex items-center gap-2 p-3 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p>{errorMensaje}</p>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={isLoading || !email || !password} 
            className="w-full bg-umi-blue hover:bg-indigo-900 text-white h-11 shadow-sm transition-all mt-2"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Iniciar Sesión"}
          </Button>
          
        </form>

        <div className="mt-8 text-center border-t border-zinc-100 pt-6">
          <p className="text-[10px] text-zinc-400">
            Plataforma protegida. El acceso no autorizado está estrictamente prohibido bajo la NOM-004-SSA3-2012.
          </p>
        </div>
      </div>
    </div>
  );
}