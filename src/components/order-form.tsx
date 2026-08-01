"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { newLineItem, calculateOrder, formatPrice, type LineItem } from "@/lib/pricing";
import { loadCart, saveCart, clearCart } from "@/lib/cart";
import { SITE, UPLOAD } from "@/lib/config";
import { ServicePicker, LineList, OrderSummary } from "./order-builder";
import { Button } from "./ui";
import { IconUpload, IconDoc, IconClose, IconCheck, IconArrow, IconTruck, IconWallet } from "./icons";

type Status = "idle" | "sending" | "done" | "error";

const deliveryIcons = { pickup: IconTruck, cod: IconWallet } as const;

export function OrderForm() {
  const [items, setItems] = useState<LineItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [delivery, setDelivery] = useState<string>(SITE.delivery[0].id);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [orderId, setOrderId] = useState("");
  const [touched, setTouched] = useState(false);
  const dropRef = useRef<HTMLLabelElement>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const existing = loadCart();
    if (existing.length) setItems(existing);
  }, []);

  useEffect(() => {
    if (status === "idle") saveCart(items);
  }, [items, status]);

  const calc = useMemo(() => calculateOrder(items), [items]);

  const add = (serviceId: string) => setItems((p) => [...p, newLineItem(serviceId)]);
  const change = (i: number, patch: Partial<LineItem>) =>
    setItems((p) => p.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const remove = (i: number) => setItems((p) => p.filter((_, idx) => idx !== i));

  const phoneValid = phone.replace(/\D/g, "").length >= 7;
  const nameValid = name.trim().length >= 2;
  const hasItems = calc.lines.length > 0;
  const canSubmit = phoneValid && nameValid && hasItems && status !== "sending";

  const validateFile = (f: File): boolean => {
    setFileError(null);
    const maxBytes = UPLOAD.maxSizeMb * 1024 * 1024;
    if (f.size > maxBytes) {
      setFileError(`Файл больше ${UPLOAD.maxSizeMb} МБ. Уменьшите размер или принесите на флешке.`);
      return false;
    }
    return true;
  };

  const onFile = (f: File | null) => {
    if (!f) {
      setFile(null);
      return;
    }
    if (validateFile(f)) setFile(f);
  };

  const submit = async () => {
    setTouched(true);
    if (!canSubmit) return;
    setStatus("sending");
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("phone", phone.trim());
      fd.append("comment", comment.trim());
      fd.append("delivery", SITE.delivery.find((d) => d.id === delivery)?.title ?? delivery);
      fd.append("items", JSON.stringify(items));
      if (file) fd.append("file", file);

      const res = await fetch("/api/order", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Не удалось отправить заказ");
      setOrderId(data.id);
      setStatus("done");
      clearCart();
    } catch (e) {
      setStatus("error");
      setErrorMsg(e instanceof Error ? e.message : "Ошибка отправки");
    }
  };

  if (status === "done") {
    return <SuccessCard orderId={orderId} total={calc.total} delivery={delivery} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
      <div className="space-y-8">
        {/* Услуги */}
        <section>
          <SectionTitle n={1} title="Состав заказа" />
          <ServicePicker items={items} onAdd={add} />
          <div className="mt-4">
            <LineList items={items} onChange={change} onRemove={remove} />
          </div>
          {touched && !hasItems && (
            <p className="mt-2 text-sm text-danger" role="alert">
              Добавьте хотя бы одну услугу.
            </p>
          )}
        </section>

        {/* Файл */}
        <section>
          <SectionTitle n={2} title="Файл для печати" optional />
          <label
            ref={dropRef}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              onFile(e.dataTransfer.files?.[0] ?? null);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragOver ? "border-yellow-deep bg-yellow-soft" : "border-line-strong bg-paper-2 hover:border-ink"
            }`}
          >
            <input
              type="file"
              className="sr-only"
              accept={UPLOAD.accept}
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-paper text-ink shadow-card">
              <IconUpload width={24} height={24} />
            </span>
            <span className="font-medium text-ink">
              Перетащите файл сюда или нажмите, чтобы выбрать
            </span>
            <span className="text-xs text-ink-3">
              {UPLOAD.acceptHuman} · до {UPLOAD.maxSizeMb} МБ
            </span>
          </label>

          {file && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-yellow-soft text-ink">
                <IconDoc width={20} height={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="text-xs text-ink-3 tnum">{(file.size / 1024 / 1024).toFixed(2)} МБ</p>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Убрать файл"
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-3 hover:bg-paper-3 hover:text-danger focus-ring"
              >
                <IconClose width={16} height={16} />
              </button>
            </div>
          )}
          {fileError && (
            <p className="mt-2 text-sm text-danger" role="alert">
              {fileError}
            </p>
          )}
          <p className="mt-2 text-xs text-ink-3">
            Нет файла под рукой? Оставьте заявку — принесёте на флешке или пришлёте в Telegram.
          </p>
        </section>

        {/* Получение */}
        <section>
          <SectionTitle n={3} title="Получение и оплата" />
          <div className="grid gap-3 sm:grid-cols-2">
            {SITE.delivery.map((d) => {
              const Icon = deliveryIcons[d.id as keyof typeof deliveryIcons];
              const on = delivery === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDelivery(d.id)}
                  aria-pressed={on}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all focus-ring ${
                    on ? "border-ink bg-paper shadow-card" : "border-line bg-paper-2 hover:border-ink"
                  }`}
                >
                  <span className="flex w-full items-center justify-between">
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-lg ${
                        on ? "bg-yellow text-ink" : "bg-paper text-ink-2"
                      }`}
                    >
                      <Icon width={19} height={19} />
                    </span>
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border ${
                        on ? "border-ink bg-ink text-paper" : "border-line-strong"
                      }`}
                    >
                      {on && <IconCheck width={12} height={12} />}
                    </span>
                  </span>
                  <span className="font-medium text-ink">{d.title}</span>
                  <span className="text-xs leading-relaxed text-ink-2">{d.text}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Контакты */}
        <section>
          <SectionTitle n={4} title="Контактные данные" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Ваше имя"
              required
              error={touched && !nameValid ? "Укажите имя" : undefined}
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="Иван"
                className="input"
              />
            </Field>
            <Field
              label="Телефон"
              required
              error={touched && !phoneValid ? "Укажите корректный телефон" : undefined}
            >
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+375 (__) ___-__-__"
                className="input"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Комментарий к заказу">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="Например: печать двусторонняя, скрепить скрепкой, нужно к 15:00"
                  className="input resize-none"
                />
              </Field>
            </div>
          </div>
        </section>
      </div>

      {/* Сводка + отправка */}
      <OrderSummary items={items}>
        {status === "error" && (
          <p className="mb-3 rounded-lg bg-danger/15 px-3 py-2 text-sm text-yellow" role="alert">
            {errorMsg}
          </p>
        )}
        <Button
          variant="primary"
          size="lg"
          full
          onClick={submit}
          disabled={status === "sending"}
        >
          {status === "sending" ? (
            <>
              <Spinner /> Отправляем…
            </>
          ) : (
            <>
              Отправить заказ
              <IconArrow width={18} height={18} />
            </>
          )}
        </Button>
        <p className="mt-3 text-center text-xs text-paper/60">
          Нажимая кнопку, вы соглашаетесь на обработку персональных данных.
        </p>
      </OrderSummary>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 10px;
          border: 1px solid var(--color-line-strong);
          background: var(--color-paper);
          padding: 0.7rem 0.85rem;
          font-size: 1rem;
          color: var(--color-ink);
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .input::placeholder {
          color: var(--color-ink-3);
        }
        .input:focus {
          outline: none;
          border-color: var(--color-ink);
          box-shadow: 0 0 0 3px var(--color-yellow-soft);
        }
      `}</style>
    </div>
  );
}

function SectionTitle({ n, title, optional }: { n: number; title: string; optional?: boolean }) {
  return (
    <h2 className="mb-3 flex items-center gap-2.5 font-display text-lg font-semibold text-ink">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-sm text-paper tnum">
        {n}
      </span>
      {title}
      {optional && (
        <span className="rounded-full bg-paper-3 px-2 py-0.5 text-xs font-normal text-ink-3">
          необязательно
        </span>
      )}
    </h2>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
      {error && (
        <span className="mt-1 block text-sm text-danger" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink"
      aria-hidden
    />
  );
}

function SuccessCard({
  orderId,
  total,
  delivery,
}: {
  orderId: string;
  total: number;
  delivery: string;
}) {
  const deliveryTitle = SITE.delivery.find((d) => d.id === delivery)?.title ?? delivery;
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-paper p-8 text-center shadow-card sm:p-12">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-yellow text-ink">
        <IconCheck width={32} height={32} />
      </span>
      <h2 className="mt-6 font-display text-2xl font-bold text-ink">Заказ принят!</h2>
      <p className="mt-2 text-ink-2">
        Номер заказа <span className="font-semibold text-ink">{orderId}</span>. Мы свяжемся с
        вами по телефону для подтверждения.
      </p>
      <div className="mx-auto mt-6 max-w-xs space-y-2 rounded-xl border border-line bg-paper-2 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-ink-2">Предв. сумма</span>
          <span className="tnum font-semibold text-ink">{formatPrice(total)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-2">Получение</span>
          <span className="font-medium text-ink">{deliveryTitle}</span>
        </div>
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button href="/" variant="outline">
          На главную
        </Button>
        <Button href="/calculator">Новый заказ</Button>
      </div>
    </div>
  );
}
