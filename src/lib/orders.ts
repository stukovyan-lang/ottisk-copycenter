/* Типы заказа + хранилище (Upstash Redis при наличии env, иначе память). */
import { Redis } from "@upstash/redis";

export const ORDER_STATUSES = ["new", "in_work", "ready", "done", "canceled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Новый",
  in_work: "В работе",
  ready: "Готов",
  done: "Выдан",
  canceled: "Отменён",
};

export type OrderLine = {
  name: string;
  details: string[];
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
};

export type Order = {
  id: string;
  createdAt: number;
  status: OrderStatus;
  name: string;
  phone: string;
  comment?: string;
  delivery: string;
  lines: OrderLine[];
  gross: number;
  discountRate: number;
  discountAmount: number;
  total: number;
  file?: { name: string; size: number };
};

const KEY = "ottisk:orders";

// ---- storage backends -------------------------------------------------
const hasRedis =
  !!process.env.KV_REST_API_URL && !!process.env.KV_REST_API_TOKEN;

const redis = hasRedis
  ? new Redis({
      url: process.env.KV_REST_API_URL!,
      token: process.env.KV_REST_API_TOKEN!,
    })
  : null;

// Память процесса — резервный вариант для dev/демо без БД.
const g = globalThis as unknown as { __ottiskOrders?: Order[] };
if (!g.__ottiskOrders) g.__ottiskOrders = [];

export async function saveOrder(order: Order): Promise<void> {
  if (redis) {
    await redis.lpush(KEY, JSON.stringify(order));
    await redis.ltrim(KEY, 0, 499);
  } else {
    g.__ottiskOrders!.unshift(order);
    if (g.__ottiskOrders!.length > 500) g.__ottiskOrders!.length = 500;
  }
}

export async function listOrders(): Promise<Order[]> {
  if (redis) {
    const raw = await redis.lrange<string | Order>(KEY, 0, 499);
    return raw.map((r) => (typeof r === "string" ? (JSON.parse(r) as Order) : r));
  }
  return g.__ottiskOrders!;
}

export async function updateStatus(id: string, status: OrderStatus): Promise<boolean> {
  if (redis) {
    const raw = await redis.lrange<string | Order>(KEY, 0, 499);
    for (let i = 0; i < raw.length; i++) {
      const o = typeof raw[i] === "string" ? (JSON.parse(raw[i] as string) as Order) : (raw[i] as Order);
      if (o.id === id) {
        o.status = status;
        await redis.lset(KEY, i, JSON.stringify(o));
        return true;
      }
    }
    return false;
  }
  const o = g.__ottiskOrders!.find((x) => x.id === id);
  if (o) {
    o.status = status;
    return true;
  }
  return false;
}

export const persistenceMode = hasRedis ? "redis" : "memory";
