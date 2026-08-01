"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/pricing";
import {
  STATUS_LABEL,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
} from "@/lib/orders";
import { Logo } from "./logo";
import { IconDoc, IconPhone, IconClock } from "./icons";

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-yellow text-ink",
  in_work: "bg-ink text-paper",
  ready: "bg-ok text-white",
  done: "bg-paper-3 text-ink-2",
  canceled: "bg-danger/15 text-danger",
};

export function DashboardClient({ mode }: { mode: string }) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 20000); // мягкий авто-рефреш
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const s = { total: orders.length, new: 0, in_work: 0, revenue: 0 };
    for (const o of orders) {
      if (o.status === "new") s.new++;
      if (o.status === "in_work") s.in_work++;
      if (o.status !== "canceled") s.revenue += o.total;
    }
    return s;
  }, [orders]);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const setStatus = async (id: string, status: OrderStatus) => {
    setOrders((p) => p.map((o) => (o.id === id ? { ...o, status } : o)));
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
      {/* Верхняя панель */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex items-center gap-4">
          <Logo showText={false} />
          <div>
            <h1 className="font-display text-xl font-bold text-ink">Заказы</h1>
            <p className="text-xs text-ink-3">
              Панель владельца · хранилище: {mode === "redis" ? "Redis" : "память (демо)"}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="rounded-lg border border-line-strong px-4 py-2 text-sm font-medium text-ink-2 transition hover:border-ink hover:text-ink focus-ring"
        >
          Выйти
        </button>
      </div>

      {/* Статистика */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Всего заказов" value={String(stats.total)} />
        <StatCard label="Новые" value={String(stats.new)} accent />
        <StatCard label="В работе" value={String(stats.in_work)} />
        <StatCard label="Сумма (акт.)" value={formatPrice(stats.revenue)} />
      </div>

      {/* Фильтры */}
      <div className="mt-8 flex flex-wrap gap-2">
        <FilterTab active={filter === "all"} onClick={() => setFilter("all")} label="Все" count={orders.length} />
        {ORDER_STATUSES.map((s) => (
          <FilterTab
            key={s}
            active={filter === s}
            onClick={() => setFilter(s)}
            label={STATUS_LABEL[s]}
            count={orders.filter((o) => o.status === s).length}
          />
        ))}
      </div>

      {/* Список */}
      <div className="mt-6 space-y-3">
        {loading ? (
          <SkeletonList />
        ) : filtered.length === 0 ? (
          <EmptyState hasAny={orders.length > 0} />
        ) : (
          filtered.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              open={openId === o.id}
              onToggle={() => setOpenId((v) => (v === o.id ? null : o.id))}
              onStatus={setStatus}
            />
          ))
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        accent ? "border-yellow-deep bg-yellow-soft" : "border-line bg-paper"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-ink-3">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink tnum">{value}</p>
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition focus-ring ${
        active ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink-2 hover:border-ink"
      }`}
    >
      {label}
      <span className={`tnum text-xs ${active ? "text-paper/70" : "text-ink-3"}`}>{count}</span>
    </button>
  );
}

function OrderCard({
  order,
  open,
  onToggle,
  onStatus,
}: {
  order: Order;
  open: boolean;
  onToggle: () => void;
  onStatus: (id: string, s: OrderStatus) => void;
}) {
  const date = new Date(order.createdAt);
  const time = date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-paper shadow-card">
      <button
        onClick={onToggle}
        className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left transition hover:bg-paper-2 focus-ring"
      >
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[order.status]}`}
        >
          {STATUS_LABEL[order.status]}
        </span>
        <span className="font-display font-semibold text-ink">{order.id}</span>
        <span className="flex items-center gap-1 text-sm text-ink-2">
          {order.name}
        </span>
        <span className="ml-auto flex items-center gap-3">
          {order.file && (
            <span className="hidden items-center gap-1 text-xs text-ink-3 sm:flex">
              <IconDoc width={14} height={14} /> файл
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-ink-3">
            <IconClock width={13} height={13} /> {time}
          </span>
          <span className="tnum font-display text-lg font-bold text-ink">
            {formatPrice(order.total)}
          </span>
        </span>
      </button>

      {open && (
        <div className="border-t border-line bg-paper-2 px-4 py-4">
          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
            {/* Состав */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">
                Состав заказа
              </p>
              <div className="space-y-1.5">
                {order.lines.map((l, i) => (
                  <div key={i} className="flex justify-between gap-3 text-sm">
                    <span className="text-ink">
                      {l.name}
                      {l.details.length > 0 && (
                        <span className="text-ink-3"> · {l.details.join(", ")}</span>
                      )}
                      <span className="text-ink-3 tnum">
                        {" "}
                        — {l.quantity} {l.unit}
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-medium text-ink">
                      {formatPrice(l.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
                <div className="flex justify-between text-ink-2">
                  <span>Сумма</span>
                  <span className="tnum">{formatPrice(order.gross)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-ink-2">
                    <span>Скидка {Math.round(order.discountRate * 100)}%</span>
                    <span className="tnum">− {formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-ink">
                  <span>Итого</span>
                  <span className="tnum">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Клиент + управление */}
            <div className="space-y-3">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">
                  Клиент
                </p>
                <a
                  href={`tel:${order.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-1.5 font-medium text-ink hover:text-yellow-deep"
                >
                  <IconPhone width={15} height={15} /> {order.phone}
                </a>
                <p className="text-sm text-ink-2">{order.name}</p>
                <p className="mt-1 text-sm text-ink-2">Получение: {order.delivery}</p>
                {order.comment && (
                  <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-sm text-ink-2">
                    «{order.comment}»
                  </p>
                )}
                {order.file && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-2">
                    <IconDoc width={15} height={15} /> {order.file.name}{" "}
                    <span className="text-ink-3 tnum">
                      ({(order.file.size / 1024 / 1024).toFixed(1)} МБ)
                    </span>
                  </p>
                )}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">
                  Изменить статус
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => onStatus(order.id, s)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus-ring ${
                        order.status === s
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink-2 hover:border-ink"
                      }`}
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl border border-line bg-paper-2" />
      ))}
    </div>
  );
}

function EmptyState({ hasAny }: { hasAny: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong bg-paper-2 px-6 py-16 text-center">
      <p className="font-medium text-ink">
        {hasAny ? "Нет заказов с таким статусом" : "Заказов пока нет"}
      </p>
      <p className="mt-1 text-sm text-ink-2">
        {hasAny
          ? "Выберите другой фильтр."
          : "Новые заказы с сайта появятся здесь автоматически."}
      </p>
    </div>
  );
}
