"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { FolderOpen, FileImage, ClipboardList, LogOut, FilePlus, UserCircle, FileText, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function Sidebar() {
  const pathname = usePathname();
  const supabase = createClient();
  
  // Inicia cerrada para darte todo el espacio de trabajo posible
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Expedientes", href: "/dashboard", icon: FolderOpen },
    { name: "Nueva Historia", href: "/dashboard/nueva-historia", icon: FilePlus },
    { name: "Imagenología", href: "/dashboard/imagenologia", icon: FileImage },
    { name: "Bitácora", href: "/dashboard/bitacora", icon: ClipboardList },
    { name: "Membretado", href: "/dashboard/formato-membretado", icon: FileText },
    { name: "Mi Perfil", href: "/dashboard/perfil", icon: UserCircle },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div 
      className={`flex flex-col h-screen bg-white border-r border-zinc-200 transition-all duration-300 ease-in-out shrink-0 print:hidden ${
        isOpen ? "w-[260px]" : "w-[72px]"
      }`}
    >
      {/* Cabecera (Botón Hamburguesa + Logo UMI) */}
      <div className="flex items-center h-20 px-4">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-zinc-600 hover:text-umi-blue hover:bg-zinc-100 rounded-xl transition-colors shrink-0"
          title="Alternar Menú"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Logo que aparece y desaparece suavemente */}
        <div className={`overflow-hidden transition-all duration-300 flex items-center ${isOpen ? "w-32 ml-3 opacity-100" : "w-0 opacity-0 ml-0"}`}>
          <Link href="/dashboard" className="relative h-10 w-28 block">
            <Image
              src="/logo-umi.png"
              alt="Logo Clínica UMI"
              fill
              className="object-contain object-left"
              priority
            />
          </Link>
        </div>
      </div>

      {/* Título de sección que se esconde */}
      <div className={`px-4 mb-2 overflow-hidden transition-all duration-300 ${isOpen ? "opacity-100 h-auto" : "opacity-0 h-0"}`}>
        <p className="text-[10px] font-bold text-zinc-400 tracking-wider whitespace-nowrap">NAVEGACIÓN CLÍNICA</p>
      </div>

      {/* Lista de Enlaces */}
      <nav className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
          const isDashboardRoot = pathname === '/dashboard' && item.href === '/dashboard';
          const isReallyActive = isActive || isDashboardRoot;
          
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center rounded-xl p-3 text-sm font-medium transition-colors ${
                isReallyActive
                  ? "bg-umi-blue/10 text-umi-blue font-bold" 
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-umi-blue"
              }`}
              title={item.name}
            >
              <Icon className={`h-5 w-5 shrink-0 ${isReallyActive ? 'text-umi-blue' : 'text-zinc-400'}`} />
              
              {/* Texto que empuja y se oculta */}
              <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isOpen ? "w-40 opacity-100 ml-3" : "w-0 opacity-0 ml-0"
              }`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Pie del Menú (Cerrar Sesión) */}
      <div className="mt-auto border-t border-zinc-100 p-3">
        
        {/* Info de sistema (Solo visible si está abierto) */}
        <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "opacity-100 h-auto mb-4" : "opacity-0 h-0 mb-0"}`}>
          <div className="px-2 flex justify-between items-center text-[10px] text-zinc-400 font-medium whitespace-nowrap">
            <span>☁ UMI Cloud v2.5</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Activo</span>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          className={`flex items-center justify-center rounded-xl p-3 text-sm font-bold text-zinc-600 transition-colors w-full ${
            isOpen 
              ? "bg-zinc-50 border border-zinc-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200" 
              : "hover:bg-red-50 hover:text-red-600"
          }`}
          title="Cerrar Sesión"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          
          <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
            isOpen ? "w-24 opacity-100 ml-2" : "w-0 opacity-0 ml-0"
          }`}>
            Cerrar Sesión
          </span>
        </button>
      </div>
    </div>
  );
}