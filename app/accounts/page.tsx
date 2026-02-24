import { getRequiredSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Building2, Users, ExternalLink } from "lucide-react";

export default async function AccountsPage() {
  const session = await getRequiredSession();
  if (session.user.userType !== "internal") redirect("/403");

  const accounts = await prisma.account.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { members: true, dataSources: true } },
    },
  });

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Contas</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Todas as contas de clientes · {accounts.length} no total
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Nome</th>
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Slug</th>
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Plano</th>
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Membros</th>
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Integrações</th>
                <th className="text-left text-zinc-400 font-medium px-5 py-3">Criada em</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {accounts.map((account) => (
                <tr key={account.id} className="hover:bg-zinc-800/40 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-zinc-800 rounded-lg flex items-center justify-center shrink-0">
                        <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                      </div>
                      <span className="text-white font-medium">{account.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-400 font-mono text-xs">{account.slug}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      account.plan === "enterprise"
                        ? "bg-purple-400/10 text-purple-400"
                        : account.plan === "pro"
                        ? "bg-blue-400/10 text-blue-400"
                        : "bg-zinc-700 text-zinc-300"
                    }`}>
                      {account.plan}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 text-zinc-300">
                      <Users className="w-3.5 h-3.5 text-zinc-500" />
                      {account._count.members}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-300">{account._count.dataSources}</td>
                  <td className="px-5 py-4 text-zinc-400">
                    {new Date(account.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/${account.slug}/overview`}
                      className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Acessar
                    </Link>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-500">
                    Nenhuma conta cadastrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
