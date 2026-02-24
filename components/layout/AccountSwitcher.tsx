"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Check, Building2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface Account {
  id: string;
  name: string;
  slug: string;
}

interface AccountSwitcherProps {
  accounts: Account[];
  currentSlug: string;
  userType: string;
}

export function AccountSwitcher({
  accounts,
  currentSlug,
  userType,
}: AccountSwitcherProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const current = accounts.find((a) => a.slug === currentSlug);

  function handleSelect(slug: string) {
    setOpen(false);
    router.push(`/${slug}/overview`);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
      >
        <div className="w-6 h-6 rounded bg-blue-600/20 flex items-center justify-center">
          <Building2 className="w-3.5 h-3.5 text-blue-400" />
        </div>
        <span className="text-sm font-medium text-white max-w-40 truncate">
          {current?.name ?? "Selecionar conta"}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-zinc-400 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute left-0 top-full mt-1 z-20 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl overflow-hidden">
            <div className="p-2 border-b border-zinc-800">
              <p className="text-xs text-zinc-500 px-2 py-1">
                {userType === "internal"
                  ? "Todas as contas"
                  : "Suas contas"}
              </p>
            </div>

            <div className="p-2 max-h-64 overflow-y-auto">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => handleSelect(account.slug)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                    account.slug === currentSlug
                      ? "bg-blue-600/20 text-blue-400"
                      : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  )}
                >
                  <span className="truncate">{account.name}</span>
                  {account.slug === currentSlug && (
                    <Check className="w-4 h-4 shrink-0" />
                  )}
                </button>
              ))}

              {accounts.length === 0 && (
                <p className="text-center text-zinc-500 text-xs py-4">
                  Nenhuma conta encontrada.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
