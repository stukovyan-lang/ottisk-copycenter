"use client";
import { useMemo, type ReactNode } from "react";
import {
  SERVICES,
  SERVICE_MAP,
  DISCOUNT_TIERS,
  calculateOrder,
  formatPrice,
  type LineItem,
} from "@/lib/pricing";
import { ICONS_BY_SERVICE, IconPlus, IconMinus, IconClose, IconCheck } from "./icons";

/* ---- Панель добавления услуг ---- */
export function ServicePicker({
  items,
  onAdd,
}: {
  items: LineItem[];
  onAdd: (serviceId: string) => void;
}) {
  const usedOther = items.some((i) => i.serviceId === "other");
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {SERVICES.map((s) => {
        const Icon = ICONS_BY_SERVICE[s.id];
        const count = items.filter((i) => i.serviceId === s.id).length;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onAdd(s.id)}
            className="group relative flex flex-col items-start gap-2 rounded-xl border border-line bg-paper p-3 text-left transition-all duration-200 hover:border-ink hover:shadow-card focus-ring"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-yellow-soft text-ink transition-colors group-hover:bg-yellow">
              <Icon width={19} height={19} />
            </span>
            <span className="text-[0.9rem] font-medium leading-tight text-ink">{s.name}</span>
            <span className="flex items-center gap-1 text-xs text-ink-3">
              <IconPlus width={13} height={13} /> добавить
            </span>
            {count > 0 && s.id !== "other" && (
              <span className="absolute right-2 top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.65rem] font-semibold text-paper tnum">
                {count}
              </span>
            )}
            {s.id === "other" && usedOther && (
              <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-ok text-paper">
                <IconCheck width={12} height={12} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---- Редактор одной позиции ---- */
function LineEditor({
  item,
  index,
  onChange,
  onRemove,
}: {
  item: LineItem;
  index: number;
  onChange: (i: number, patch: Partial<LineItem>) => void;
  onRemove: (i: number) => void;
}) {
  const svc = SERVICE_MAP[item.serviceId];
  if (!svc) return null;
  const Icon = ICONS_BY_SERVICE[svc.id];

  const toggleAddon = (id: string) => {
    const set = new Set(item.addonIds ?? []);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    onChange(index, { addonIds: [...set] });
  };

  return (
    <div className="rounded-xl border border-line bg-paper p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-yellow-soft text-ink">
            <Icon width={19} height={19} />
          </span>
          <div>
            <p className="font-medium leading-tight text-ink">{svc.name}</p>
            <p className="text-xs text-ink-3">
              единица: {svc.unit}
              {svc.countsToVolume ? " · учитывается в скидке" : ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          aria-label={`Убрать ${svc.name}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-paper-3 hover:text-danger focus-ring"
        >
          <IconClose width={16} height={16} />
        </button>
      </div>

      {/* Варианты (цвет и т.п.) */}
      {svc.variants && svc.variants.length > 0 && (
        <ChipRow
          label="Тип"
          options={svc.variants.map((v) => ({ id: v.id, label: v.label }))}
          value={item.variantId ?? svc.variants[0].id}
          onChange={(id) => onChange(index, { variantId: id })}
        />
      )}

      {/* Формат */}
      {svc.formats && svc.formats.length > 0 && (
        <ChipRow
          label="Формат"
          options={svc.formats.map((f) => ({ id: f.id, label: f.label }))}
          value={item.formatId ?? svc.formats[0].id}
          onChange={(id) => onChange(index, { formatId: id })}
        />
      )}

      {/* Доп. услуги */}
      {svc.addons && svc.addons.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-3">
            Дополнительно
          </p>
          <div className="flex flex-wrap gap-1.5">
            {svc.addons.map((a) => {
              const on = (item.addonIds ?? []).includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAddon(a.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all focus-ring ${
                    on
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-paper text-ink-2 hover:border-ink"
                  }`}
                >
                  {on && <IconCheck width={12} height={12} />}
                  {a.label}
                  {a.price > 0 && (
                    <span className="tnum opacity-70">+{a.price.toFixed(2)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Количество */}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-ink-2">Количество ({svc.unit})</span>
        <Stepper
          value={item.quantity}
          onChange={(q) => onChange(index, { quantity: q })}
        />
      </div>
    </div>
  );
}

function ChipRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-3">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(o.id)}
              aria-pressed={on}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all focus-ring ${
                on
                  ? "border-yellow-deep bg-yellow text-ink"
                  : "border-line bg-paper text-ink-2 hover:border-ink"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const set = (v: number) => onChange(Math.max(1, Math.min(100000, Math.floor(v || 1))));
  return (
    <div className="flex items-center gap-1 rounded-lg border border-line bg-paper-2 p-1">
      <button
        type="button"
        onClick={() => set(value - 1)}
        aria-label="Уменьшить"
        className="grid h-8 w-8 place-items-center rounded-md text-ink transition-colors hover:bg-paper-3 focus-ring disabled:opacity-40"
        disabled={value <= 1}
      >
        <IconMinus width={16} height={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        aria-label="Количество"
        className="tnum w-14 bg-transparent text-center text-base font-semibold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => set(value + 1)}
        aria-label="Увеличить"
        className="grid h-8 w-8 place-items-center rounded-md text-ink transition-colors hover:bg-paper-3 focus-ring"
      >
        <IconPlus width={16} height={16} />
      </button>
    </div>
  );
}

/* ---- Список позиций ---- */
export function LineList({
  items,
  onChange,
  onRemove,
}: {
  items: LineItem[];
  onChange: (i: number, patch: Partial<LineItem>) => void;
  onRemove: (i: number) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-paper-2 px-6 py-12 text-center">
        <p className="font-medium text-ink">Заказ пока пуст</p>
        <p className="mt-1 text-sm text-ink-2">
          Выберите услуги выше, чтобы рассчитать стоимость.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <LineEditor
          key={i}
          item={it}
          index={i}
          onChange={onChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

/* ---- Сводка расчёта со шкалой скидок ---- */
export function OrderSummary({
  items,
  children,
  sticky = true,
}: {
  items: LineItem[];
  children?: ReactNode;
  sticky?: boolean;
}) {
  const calc = useMemo(() => calculateOrder(items), [items]);
  const nextTier = DISCOUNT_TIERS.find((t) => t.from > calc.sheets);
  const toNext = nextTier ? nextTier.from - calc.sheets : 0;
  const progressMax = nextTier ? nextTier.from : Math.max(calc.sheets, 1);
  const progress = Math.min(100, (calc.sheets / progressMax) * 100);

  return (
    <div className={sticky ? "lg:sticky lg:top-24" : ""}>
      <div className="overflow-hidden rounded-2xl border border-ink bg-ink text-paper shadow-pop">
        <div className="border-b border-white/10 px-5 py-4">
          <h3 className="font-display text-lg font-semibold">Расчёт заказа</h3>
        </div>

        <div className="space-y-3 px-5 py-4">
          {calc.lines.length === 0 ? (
            <p className="py-4 text-center text-sm text-paper/60">
              Добавьте услуги для расчёта
            </p>
          ) : (
            calc.lines.map((l, i) => (
              <div key={i} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-paper/85">
                  {l.name}
                  <span className="text-paper/45">
                    {" "}
                    · {l.quantity} × {l.unitPrice.toFixed(2)}
                  </span>
                </span>
                <span className="tnum shrink-0 font-medium">{formatPrice(l.subtotal)}</span>
              </div>
            ))
          )}
        </div>

        {/* Прогресс к следующей скидке */}
        {calc.lines.length > 0 && (
          <div className="border-t border-white/10 px-5 py-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-paper/70">
                Объём: <span className="tnum font-semibold text-paper">{calc.sheets}</span> л.
              </span>
              <span className="font-medium text-yellow">
                скидка {Math.round(calc.discount.rate * 100)}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-yellow transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            {nextTier && (
              <p className="mt-2 text-xs text-paper/60">
                Ещё <span className="tnum font-semibold text-paper">{toNext}</span> л. до скидки{" "}
                {Math.round(nextTier.rate * 100)}%
              </p>
            )}
          </div>
        )}

        {/* Итоги */}
        <div className="space-y-2 border-t border-white/10 px-5 py-4">
          <Row label="Сумма" value={formatPrice(calc.gross)} muted />
          {calc.discountAmount > 0 && (
            <Row
              label={`Скидка ${Math.round(calc.discount.rate * 100)}%`}
              value={`− ${formatPrice(calc.discountAmount)}`}
              accent
            />
          )}
          <div className="mt-1 flex items-baseline justify-between border-t border-white/10 pt-3">
            <span className="font-display text-base font-semibold">Итого</span>
            <span className="tnum font-display text-2xl font-bold text-yellow">
              {formatPrice(calc.total)}
            </span>
          </div>
        </div>

        {children && <div className="px-5 pb-5">{children}</div>}
      </div>

      <p className="mt-3 px-1 text-xs leading-relaxed text-ink-3">
        Расчёт предварительный. Итоговую стоимость подтвердит оператор после проверки файла.
        Оплата — при получении (самовывоз или наложенный платёж).
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span className={muted ? "text-paper/70" : accent ? "text-yellow" : "text-paper"}>
        {label}
      </span>
      <span className={`tnum font-medium ${accent ? "text-yellow" : "text-paper"}`}>
        {value}
      </span>
    </div>
  );
}
