"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import {
  LayoutDashboard,
  Megaphone,
  ShoppingCart,
  Settings,
  Users,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  accountSlug: string;
  userType: string;
}

export function Sidebar({ accountSlug, userType }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const base = `/${accountSlug}`;

  const navItems = [
    {
      label: "Visão Geral",
      href: `${base}/overview`,
      icon: LayoutDashboard,
    },
    {
      label: "Anúncios",
      href: `${base}/ads`,
      icon: Megaphone,
    },
    {
      label: "E-commerce",
      href: `${base}/ecommerce`,
      icon: ShoppingCart,
    },
    {
      label: "Configurações",
      href: `${base}/settings`,
      icon: Settings,
    },
  ];

  const internalItems =
    userType === "internal"
      ? [
          {
            label: "Admin",
            href: "/admin",
            icon: Shield,
          },
          {
            label: "Contas",
            href: "/accounts",
            icon: Users,
          },
        ]
      : [];

  function isActive(href: string) {
    return pathname.startsWith(href);
  }

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-zinc-900 border-r border-zinc-800 transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-zinc-800">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">A</span>
        </div>
        {!collapsed && (
          <span className="ml-3 font-semibold text-white text-sm truncate">
            Analytics Hub
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                active
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {internalItems.length > 0 && (
          <>
            <div className="pt-3 pb-1">
              {!collapsed && (
                <p className="text-xs text-zinc-600 uppercase tracking-wider px-3">
                  Interno
                </p>
              )}
            </div>
            {internalItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                    active
                      ? "bg-blue-600/20 text-blue-400"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* Collapse button */}
      <div className="p-3 border-t border-zinc-800">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>
    </aside>
  );
}
