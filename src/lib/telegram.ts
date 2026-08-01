/* Уведомления владельцу: Telegram (текст + файл заказа) и заготовка SMS.
   Работает при заданных env; иначе тихо пропускает (не ломает заказ). */
import type { Order } from "./orders";
import { formatPrice } from "./pricing";
import { STATUS_LABEL } from "./orders";

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export const telegramConfigured = !!TOKEN && !!CHAT_ID;

function orderText(order: Order): string {
  const lines = order.lines
    .map(
      (l) =>
        `• ${l.name}${l.details.length ? ` (${l.details.join(", ")})` : ""} — ${l.quantity} ${l.unit} × ${formatPrice(
          l.unitPrice,
        )} = ${formatPrice(l.subtotal)}`,
    )
    .join("\n");

  const discount =
    order.discountAmount > 0
      ? `\nСкидка: −${formatPrice(order.discountAmount)} (${Math.round(order.discountRate * 100)}%)`
      : "";

  return [
    `🖨 <b>Новый заказ ${order.id}</b>`,
    `Статус: ${STATUS_LABEL[order.status]}`,
    ``,
    `<b>Клиент:</b> ${escapeHtml(order.name)}`,
    `<b>Телефон:</b> ${escapeHtml(order.phone)}`,
    `<b>Получение:</b> ${escapeHtml(order.delivery)}`,
    order.comment ? `<b>Комментарий:</b> ${escapeHtml(order.comment)}` : ``,
    ``,
    `<b>Состав:</b>`,
    lines,
    ``,
    `Сумма: ${formatPrice(order.gross)}${discount}`,
    `<b>Итого: ${formatPrice(order.total)}</b>`,
  ]
    .filter(Boolean)
    .join("\n");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function notifyTelegram(order: Order, file?: File | null): Promise<void> {
  if (!telegramConfigured) return;
  const text = orderText(order);

  try {
    if (file && file.size > 0) {
      // Отправляем сам файл заказа документом + подпись
      const form = new FormData();
      form.append("chat_id", CHAT_ID!);
      form.append("caption", text.slice(0, 1024));
      form.append("parse_mode", "HTML");
      form.append("document", file, file.name);
      const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, {
        method: "POST",
        body: form,
      });
      // Если подпись обрезалась — дошлём полный текст отдельным сообщением
      if (res.ok && text.length > 1024) await sendMessage(text);
      if (!res.ok) await sendMessage(text);
    } else {
      await sendMessage(text);
    }
  } catch (e) {
    console.error("Telegram notify failed:", e);
  }
}

async function sendMessage(text: string): Promise<void> {
  await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
}

/* SMS — заготовка. Подключается провайдер (SMS.by / Twilio) при выборе заказчиком.
   Оставлено как явная точка расширения, чтобы не блокировать запуск. */
export async function notifySms(order: Order): Promise<void> {
  const to = process.env.SMS_OWNER_PHONE;
  const apiKey = process.env.SMS_API_KEY;
  if (!to || !apiKey) return; // не настроено — пропускаем
  // TODO: интеграция выбранного SMS-провайдера
  console.info(`[SMS stub] Новый заказ ${order.id} для ${to}`);
}
