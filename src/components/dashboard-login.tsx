"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui";
import { Logo } from "./logo";
import { IconShield } from "./icons";

export function DashboardLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Ошибка входа");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка входа");
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[70vh] place-items-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo />
          <span className="mt-6 grid h-12 w-12 place-items-center rounded-xl bg-yellow-soft text-ink">
            <IconShield width={24} height={24} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">Кабинет владельца</h1>
          <p className="mt-1 text-sm text-ink-2">
            Панель приёма и обработки заказов. Вход по паролю.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Пароль</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              autoComplete="current-password"
              className="w-full rounded-[10px] border border-line-strong bg-paper px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-ink focus:shadow-[0_0_0_3px_var(--color-yellow-soft)]"
              placeholder="Введите пароль"
            />
          </label>
          {error && (
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" full size="lg" disabled={loading || !password}>
            {loading ? "Проверяем…" : "Войти"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-3">
          Демо-пароль: <code className="rounded bg-paper-3 px-1.5 py-0.5">ottisk-demo</code>
          <br />
          В продакшене задаётся через переменную окружения DASHBOARD_PASSWORD.
        </p>
      </div>
    </div>
  );
}
