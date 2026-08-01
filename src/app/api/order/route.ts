import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateOrder, type LineItem } from "@/lib/pricing";
import { saveOrder, type Order } from "@/lib/orders";
import { notifyTelegram, notifySms } from "@/lib/telegram";
import { UPLOAD } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const itemSchema = z.object({
  serviceId: z.string(),
  quantity: z.number().int().positive().max(100000),
  variantId: z.string().optional(),
  formatId: z.string().optional(),
  addonIds: z.array(z.string()).optional(),
});

function makeId(): string {
  const now = new Date();
  const d = `${String(now.getDate()).padStart(2, "0")}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `SM-${d}-${rnd}`;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const comment = String(form.get("comment") ?? "").trim();
    const delivery = String(form.get("delivery") ?? "").trim();
    const rawItems = String(form.get("items") ?? "[]");
    const file = form.get("file");

    if (name.length < 2) {
      return NextResponse.json({ error: "Укажите имя" }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json({ error: "Укажите корректный телефон" }, { status: 400 });
    }

    let items: LineItem[];
    try {
      items = z.array(itemSchema).parse(JSON.parse(rawItems));
    } catch {
      return NextResponse.json({ error: "Некорректный состав заказа" }, { status: 400 });
    }

    const calc = calculateOrder(items);
    if (calc.lines.length === 0) {
      return NextResponse.json({ error: "Добавьте хотя бы одну услугу" }, { status: 400 });
    }

    // Проверка файла
    let uploaded: File | null = null;
    if (file && file instanceof File && file.size > 0) {
      if (file.size > UPLOAD.maxSizeMb * 1024 * 1024) {
        return NextResponse.json(
          { error: `Файл больше ${UPLOAD.maxSizeMb} МБ` },
          { status: 400 },
        );
      }
      uploaded = file;
    }

    const order: Order = {
      id: makeId(),
      createdAt: Date.now(),
      status: "new",
      name,
      phone,
      comment: comment || undefined,
      delivery: delivery || "Самовывоз",
      lines: calc.lines.map((l) => ({
        name: l.name,
        details: l.details,
        quantity: l.quantity,
        unit: l.unit,
        unitPrice: l.unitPrice,
        subtotal: l.subtotal,
      })),
      gross: calc.gross,
      discountRate: calc.discount.rate,
      discountAmount: calc.discountAmount,
      total: calc.total,
      file: uploaded ? { name: uploaded.name, size: uploaded.size } : undefined,
    };

    await saveOrder(order);

    // Уведомления владельцу (не блокируют ответ клиенту при сбое)
    await Promise.allSettled([notifyTelegram(order, uploaded), notifySms(order)]);

    return NextResponse.json({ id: order.id, total: order.total });
  } catch (e) {
    console.error("Order error:", e);
    return NextResponse.json({ error: "Внутренняя ошибка. Попробуйте ещё раз." }, { status: 500 });
  }
}
