"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { newLineItem, type LineItem } from "@/lib/pricing";
import { saveCart, loadCart } from "@/lib/cart";
import { ServicePicker, LineList, OrderSummary } from "./order-builder";
import { Button } from "./ui";
import { IconArrow } from "./icons";

export function CalculatorView() {
  const router = useRouter();
  const [items, setItems] = useState<LineItem[]>([]);

  useEffect(() => {
    const existing = loadCart();
    if (existing.length) setItems(existing);
  }, []);

  const add = (serviceId: string) => setItems((p) => [...p, newLineItem(serviceId)]);
  const change = (i: number, patch: Partial<LineItem>) =>
    setItems((p) => p.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const remove = (i: number) => setItems((p) => p.filter((_, idx) => idx !== i));

  const proceed = () => {
    saveCart(items);
    router.push("/order");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
      <div className="space-y-6">
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">
            1. Выберите услуги
          </h2>
          <ServicePicker items={items} onAdd={add} />
        </section>

        <section>
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">
            2. Настройте параметры
          </h2>
          <LineList items={items} onChange={change} onRemove={remove} />
        </section>
      </div>

      <OrderSummary items={items}>
        <Button variant="primary" size="lg" full onClick={proceed} className="mt-1">
          Оформить заказ
          <IconArrow width={18} height={18} />
        </Button>
      </OrderSummary>
    </div>
  );
}
