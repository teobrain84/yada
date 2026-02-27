"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  FileText,
  Users,
  Package,
  Settings,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  ChevronDown,
  Briefcase,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const nav = [
  {
    label: "Principale",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/quotes", icon: FileText, label: "Preventivi" },
      { href: "/clients", icon: Users, label: "Clienti" },
    ],
  },
  {
    label: "Admin",
    adminOnly: true,
    items: [
      { href: "/admin/services", icon: List, label: "Listino Servizi" },
      { href: "/admin/packages", icon: Package, label: "Pacchetti" },
      { href: "/admin/templates", icon: Briefcase, label: "Template PDF" },
      { href: "/admin/users", icon: ShieldCheck, label: "Utenti & Ruoli" },
      { href: "/admin/settings", icon: Settings, label: "Impostazioni" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const role = (session?.user as any)?.role;
  const orgName = (session?.user as any)?.organizationName || "Yada Factory";

  return (
    <aside className="w-60 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0 overflow-y-auto scrollbar-thin">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yada-obsidian rounded-lg flex items-center justify-center">
            <span className="text-yada-lime font-display font-black text-sm">Y</span>
          </div>
          <div>
            <div className="font-display font-bold text-sm text-yada-obsidian leading-none">
              {orgName}
            </div>
            <div className="text-[10px] text-gray-400 mt-0.5">Preventivi AI</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-6">
        {nav.map((section) => {
          if (section.adminOnly && role !== "ADMIN") return null;
          return (
            <div key={section.label}>
              <div className="px-3 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                {section.label}
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn("sidebar-link", isActive && "sidebar-link-active")}
                      >
                        <item.icon size={16} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={() => setUserMenuOpen((v) => !v)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-full bg-yada-obsidian flex items-center justify-center text-yada-lime font-display font-bold text-sm flex-shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {session?.user?.name || session?.user?.email || "Utente"}
            </div>
            <div className="text-[10px] text-gray-400">
              {role === "ADMIN" ? "Admin" : role === "SALES" ? "Sales" : "Viewer"}
            </div>
          </div>
          <ChevronDown size={14} className={cn("text-gray-400 transition-transform", userMenuOpen && "rotate-180")} />
        </button>

        {userMenuOpen && (
          <div className="mt-1 mx-1 bg-white border border-gray-100 rounded-xl shadow-elevated overflow-hidden">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={14} />
              Esci
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
