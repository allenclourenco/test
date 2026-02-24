import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="text-center">
        <p className="text-blue-400 text-sm font-medium mb-2">403</p>
        <h1 className="text-3xl font-bold text-white mb-4">Acesso negado</h1>
        <p className="text-zinc-400 mb-6 max-w-sm">
          Você não tem permissão para acessar este recurso.
        </p>
        <Link
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
