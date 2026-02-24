"use client";

import { signOut } from "next-auth/react";
import { Bell, LogOut, User } from "lucide-react";
import { AccountSwitcher } from "./AccountSwitcher";

interface TopbarProps {
  userName: string | null;
  userImage: string | null;
  userType: string;
  currentAccountSlug: string;
  accounts: Array<{ id: string; name: string; slug: string }>;
}

export function Topbar({
  userName,
  userImage,
  userType,
  currentAccountSlug,
  accounts,
}: TopbarProps) {
  return (
    <header className="h-16 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-6 shrink-0">
      {/* Account switcher (left) */}
      <AccountSwitcher
        accounts={accounts}
        currentSlug={currentAccountSlug}
        userType={userType}
      />

      {/* Right actions */}
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors relative">
          <Bell className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 pl-3 border-l border-zinc-700">
          <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center overflow-hidden">
            {userImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={userImage} alt={userName ?? ""} className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-zinc-400" />
            )}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white leading-none">
              {userName ?? "Usuário"}
            </p>
            <p className="text-xs text-zinc-500 capitalize">{userType}</p>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="ml-2 p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
