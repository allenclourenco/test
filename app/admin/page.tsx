import { getRequiredSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Users,
  Database,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

async function getAdminStats() {
  const [accountCount, userCount, sourceCount, syncJobs, recentAuditLogs] =
    await Promise.all([
      prisma.account.count(),
      prisma.user.count(),
      prisma.dataSource.count({ where: { status: { not: "disconnected" } } }),
      prisma.syncJob.findMany({
        take: 10,
        orderBy: { startedAt: "desc" },
        include: {
          account: { select: { name: true, slug: true } },
          dataSource: { select: { name: true, type: true } },
        },
      }),
      prisma.auditLog.findMany({
        take: 15,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

  return { accountCount, userCount, sourceCount, syncJobs, recentAuditLogs };
}

const SYNC_STATUS_CONFIG: Record<
  string,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  success: { label: "Sucesso", icon: CheckCircle2, className: "text-emerald-400" },
  failed: { label: "Falhou", icon: XCircle, className: "text-red-400" },
  running: { label: "Executando", icon: Clock, className: "text-blue-400" },
};

export default async function AdminPage() {
  const session = await getRequiredSession();
  if (session.user.userType !== "internal") redirect("/403");

  const { accountCount, userCount, sourceCount, syncJobs, recentAuditLogs } =
    await getAdminStats();

  const stats = [
    { label: "Contas", value: accountCount, icon: Building2, href: "/accounts" },
    { label: "Usuários", value: userCount, icon: Users, href: null },
    { label: "Integrações Ativas", value: sourceCount, icon: Database, href: null },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Painel Admin</h1>
          <p className="text-zinc-400 text-sm mt-1">Visão geral do sistema</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            const inner = (
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-zinc-800 rounded-lg">
                    <Icon className="w-4 h-4 text-zinc-400" />
                  </div>
                  <p className="text-sm text-zinc-400">{s.label}</p>
                </div>
                <p className="text-3xl font-bold text-white">{s.value}</p>
              </div>
            );
            return s.href ? (
              <Link key={s.label} href={s.href}>
                {inner}
              </Link>
            ) : (
              <div key={s.label}>{inner}</div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent sync jobs */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800">
              <h2 className="font-semibold text-white text-sm">Últimos Syncs</h2>
            </div>
            {syncJobs.length === 0 ? (
              <p className="text-zinc-500 text-sm px-5 py-8 text-center">
                Nenhum sync registrado.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-800">
                {syncJobs.map((job) => {
                  const cfg = SYNC_STATUS_CONFIG[job.status] ?? {
                    label: job.status,
                    icon: AlertTriangle,
                    className: "text-zinc-400",
                  };
                  const StatusIcon = cfg.icon;
                  return (
                    <li key={job.id} className="px-5 py-3 flex items-center gap-3">
                      <StatusIcon className={`w-4 h-4 shrink-0 ${cfg.className}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">
                          {job.account.name} · {job.dataSource.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Date(job.startedAt).toLocaleString("pt-BR")}
                          {job.rowsSynced != null && ` · ${job.rowsSynced} linhas`}
                        </p>
                      </div>
                      <span className={`text-xs font-medium ${cfg.className}`}>
                        {cfg.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Audit log */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800">
              <h2 className="font-semibold text-white text-sm">Audit Log</h2>
            </div>
            {recentAuditLogs.length === 0 ? (
              <p className="text-zinc-500 text-sm px-5 py-8 text-center">
                Nenhum log registrado.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-800">
                {recentAuditLogs.map((log) => (
                  <li key={log.id} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-white font-mono">{log.action}</p>
                      <p className="text-xs text-zinc-500 shrink-0">
                        {new Date(log.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 truncate">
                      {log.user.name ?? log.user.email}
                      {log.resource && ` · ${log.resource}`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex">
          <Link
            href="/"
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            ← Voltar ao dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
