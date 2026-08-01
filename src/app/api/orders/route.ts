import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthed } from "@/lib/auth";
import { listOrders, updateStatus, ORDER_STATUSES } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(ORDER_STATUSES),
});

export async function PATCH(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }
  const ok = await updateStatus(parsed.data.id, parsed.data.status);
  if (!ok) return NextResponse.json({ error: "Заказ не найден" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
