"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { FolderOpen, FileImage, ClipboardList, LogOut, FilePlus, UserCircle, FileText, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function Sidebar() {
  const pathname = usePathname();
  const supabase = createClient();
  
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Expedientes Clínicos", href: "/dashboard", icon: FolderOpen },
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

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed top-4 left-4 z-40 p-2.5 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-700 hover:text-umi-blue hover:bg-zinc-50 transition-all print:hidden ${
          isOpen ? 'opacity-0 pointer-events-none scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <Menu className="h-6 w-6" />
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-zinc-900/50 backdrop-blur-sm z-40 print:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[280px] flex-col bg-white px-4 py-6 shadow-2xl transition-transform duration-300 ease-in-out print:hidden ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-2 bg-zinc-100 text-zinc-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-8 px-2 mt-2">
          <Link href="/dashboard" className="block cursor-pointer hover:opacity-80 transition-opacity">
            <div className="relative h-12 w-32">
              <Image
                src="/logo-umi.png"
                alt="Logo Clínica UMI"
                fill
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>
        </div>

        <div className="px-2 mb-3">
          <p className="text-[11px] font-bold text-zinc-400 tracking-wider">NAVEGACIÓN CLÍNICA</p>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2 custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
            const isDashboardRoot = pathname === '/dashboard' && item.href === '/dashboard';
            const isReallyActive = isActive || isDashboardRoot;
            
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isReallyActive
                    ? "bg-umi-blue/10 text-umi-blue font-bold" 
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-umi-blue"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${isReallyActive ? 'text-umi-blue' : 'text-zinc-400'}`} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-zinc-100 pt-5">
          <div className="px-2 pb-4 flex justify-between items-center text-[10px] text-zinc-400 font-medium">
            <span>☁ UMI Cloud v2.5</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Sistema Activo</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-zinc-600 bg-zinc-50 border border-zinc-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </button>
        </div>
      </div>
    </>
  );
}