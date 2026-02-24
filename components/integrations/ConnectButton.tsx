"use client";

import { useState } from "react";
import { Loader2, Link2, Link2Off } from "lucide-react";

interface ConnectButtonProps {
  integrationType: string;
  accountSlug: string;
  connected: boolean;
}

const OAUTH_ROUTES: Record<string, string> = {
  meta_ads: "/api/integrations/meta/connect",
  google_ads: "/api/integrations/google/connect?type=google_ads",
  google_analytics: "/api/integrations/google/connect?type=google_analytics",
};

export function ConnectButton({
  integrationType,
  accountSlug,
  connected,
}: ConnectButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleConnect() {
    setLoading(true);
    const route = OAUTH_ROUTES[integrationType];
    if (!route) return;
    // Pass accountSlug as state context
    window.location.href = `${route}&account=${accountSlug}`;
  }

  async function handleDisconnect() {
    if (!confirm("Desconectar esta integração?")) return;
    setLoading(true);
    await fetch(`/api/integrations/${integrationType}/disconnect`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountSlug }),
    });
    window.location.reload();
  }

  if (connected) {
    return (
      <button
        onClick={handleDisconnect}
        disabled={loading}
        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 disabled:opacity-50 transition-colors"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Link2Off className="w-3.5 h-3.5" />
        )}
        Desconectar
      </button>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={loading}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Link2 className="w-3.5 h-3.5" />
      )}
      Conectar
    </button>
  );
}
