import type { Metadata } from "next";
import { isAuthed } from "@/lib/auth";
import { persistenceMode } from "@/lib/orders";
import { DashboardLogin } from "@/components/dashboard-login";
import { DashboardClient } from "@/components/dashboard-client";

export const metadata: Metadata = {
  title: "Кабинет владельца",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const authed = await isAuthed();
  if (!authed) return <DashboardLogin />;
  return <DashboardClient mode={persistenceMode} />;
}
