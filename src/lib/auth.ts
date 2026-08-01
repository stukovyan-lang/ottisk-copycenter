/* Простая защита дашборда паролем через подписанную cookie.
   Пароль — env DASHBOARD_PASSWORD (по умолчанию демо-значение). */
import { cookies } from "next/headers";
import { createHmac } from "crypto";

const PASSWORD = process.env.DASHBOARD_PASSWORD || "ottisk-demo";
const SECRET = process.env.DASHBOARD_SECRET || "ottisk-secret-change-me";
export const COOKIE = "ottisk_session";

export function sign(value: string): string {
  const mac = createHmac("sha256", SECRET).update(value).digest("hex").slice(0, 32);
  return `${value}.${mac}`;
}

export function verify(token: string | undefined): boolean {
  if (!token) return false;
  const [value, mac] = token.split(".");
  if (!value || !mac) return false;
  return sign(value) === token && value === "owner";
}

export function checkPassword(input: string): boolean {
  return input === PASSWORD;
}

export function sessionToken(): string {
  return sign("owner");
}

export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  return verify(store.get(COOKIE)?.value);
}
