"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    accountName: "",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setErrors(data.error || {});
      setLoading(false);
      return;
    }

    // Auto login after registration
    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    router.push("/");
    router.refresh();
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-xl">
      <h2 className="text-xl font-semibold text-white mb-6">Criar conta</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {[
          { name: "name", label: "Seu nome", type: "text", placeholder: "João Silva" },
          { name: "email", label: "Email", type: "email", placeholder: "joao@empresa.com" },
          { name: "password", label: "Senha", type: "password", placeholder: "Mínimo 8 caracteres" },
          { name: "accountName", label: "Nome da empresa (opcional)", type: "text", placeholder: "Minha Loja" },
        ].map((field) => (
          <div key={field.name}>
            <label className="block text-sm text-zinc-400 mb-1.5">
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.name}
              value={form[field.name as keyof typeof form]}
              onChange={handleChange}
              required={field.name !== "accountName"}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={field.placeholder}
            />
            {errors[field.name]?.map((e) => (
              <p key={e} className="text-red-400 text-xs mt-1">
                {e}
              </p>
            ))}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
        >
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-500 mt-6">
        Já tem conta?{" "}
        <Link href="/login" className="text-blue-400 hover:text-blue-300">
          Entrar
        </Link>
      </p>
    </div>
  );
}
