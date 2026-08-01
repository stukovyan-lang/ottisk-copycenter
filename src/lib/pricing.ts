/* ============================================================
   Прайс-лист и логика расчёта стоимости.
   ⚠️  Цены — ОРИЕНТИРОВОЧНЫЕ (плейсхолдеры). По ТЗ точные
   значения заполняет заказчик. Меняются ТОЛЬКО в этом файле.
   Валюта: белорусский рубль (р.).
   ============================================================ */

export const CURRENCY = "р.";

export type OptionPrice = {
  id: string;
  label: string;
  price: number; // за единицу
  hint?: string;
};

export type ServiceUnit = "лист A4" | "лист A3" | "лист" | "шт." | "экз.";

export type Service = {
  id: string;
  name: string;
  short: string;
  unit: ServiceUnit;
  basePrice: number; // базовая цена за единицу (наименьшая опция)
  /** Опции печати/копирования (цвет и т.п.) — влияют на цену за единицу. */
  variants?: OptionPrice[];
  /** Множители формата (A4 = 1). */
  formats?: OptionPrice[];
  /** Доп. услуги за единицу (двусторонняя печать, плотная бумага). */
  addons?: OptionPrice[];
  /** true — количество считается в листах и участвует в скидке за объём. */
  countsToVolume: boolean;
  category: "print" | "copy" | "scan" | "finish";
  popular?: boolean;
};

/* ---------------------------------------------------------------
   ПЕРЕЧЕНЬ УСЛУГ (из ТЗ, п.4)
   --------------------------------------------------------------- */
export const SERVICES: Service[] = [
  {
    id: "print-bw",
    name: "Печать ч/б",
    short: "Чёрно-белая печать документов, рефератов, курсовых.",
    unit: "лист A4",
    basePrice: 0.1,
    category: "print",
    countsToVolume: true,
    popular: true,
    formats: [
      { id: "a4", label: "A4", price: 1 },
      { id: "a3", label: "A3", price: 2, hint: "×2 к цене A4" },
    ],
    addons: [
      { id: "duplex", label: "Двусторонняя печать", price: 0.06, hint: "за лист" },
      { id: "thick", label: "Плотная бумага 160 г", price: 0.08, hint: "за лист" },
    ],
  },
  {
    id: "print-color",
    name: "Печать цветная",
    short: "Полноцветная печать фото, презентаций, макетов.",
    unit: "лист A4",
    basePrice: 0.5,
    category: "print",
    countsToVolume: true,
    popular: true,
    formats: [
      { id: "a4", label: "A4", price: 1 },
      { id: "a3", label: "A3", price: 2, hint: "×2 к цене A4" },
    ],
    addons: [
      { id: "duplex", label: "Двусторонняя печать", price: 0.3, hint: "за лист" },
      { id: "photo", label: "Фотобумага глянец", price: 0.6, hint: "за лист" },
    ],
  },
  {
    id: "copy",
    name: "Копирование",
    short: "Быстрое копирование документов любого объёма.",
    unit: "лист",
    basePrice: 0.1,
    category: "copy",
    countsToVolume: true,
    variants: [
      { id: "bw", label: "Ч/б", price: 0.1 },
      { id: "color", label: "Цветное", price: 0.55 },
    ],
    formats: [
      { id: "a4", label: "A4", price: 1 },
      { id: "a3", label: "A3", price: 2, hint: "×2 к цене A4" },
    ],
  },
  {
    id: "scan",
    name: "Сканирование",
    short: "Сканы в PDF/JPG, отправка на почту или на флешку.",
    unit: "лист",
    basePrice: 0.15,
    category: "scan",
    countsToVolume: true,
    addons: [{ id: "email", label: "Отправка на e-mail", price: 0, hint: "бесплатно" }],
  },
  {
    id: "binding",
    name: "Брошюровка / переплёт",
    short: "Пружина, металлическая пружина или термопереплёт.",
    unit: "шт.",
    basePrice: 2,
    category: "finish",
    countsToVolume: false,
    variants: [
      { id: "plastic", label: "Пластиковая пружина", price: 2 },
      { id: "metal", label: "Металлическая пружина", price: 3 },
      { id: "thermo", label: "Термопереплёт", price: 5 },
    ],
  },
  {
    id: "lamination",
    name: "Ламинирование",
    short: "Защита документов плёнкой A4 / A3.",
    unit: "лист",
    basePrice: 1,
    category: "finish",
    countsToVolume: false,
    formats: [
      { id: "a4", label: "A4", price: 1 },
      { id: "a3", label: "A3", price: 1.8, hint: "×1.8 к цене A4" },
    ],
  },
  {
    id: "other",
    name: "Прочие услуги",
    short: "Визитки, листовки, широкоформатная печать — по запросу.",
    unit: "шт.",
    basePrice: 0,
    category: "finish",
    countsToVolume: false,
  },
];

export const SERVICE_MAP: Record<string, Service> = Object.fromEntries(
  SERVICES.map((s) => [s.id, s]),
);

/* ---------------------------------------------------------------
   ШКАЛА СКИДОК ЗА ОБЪЁМ (ТЗ п.3, п.4 — «логика скидок»)
   Скидка считается от количества листов, участвующих в объёме
   (печать/копирование/сканирование).
   --------------------------------------------------------------- */
export type DiscountTier = {
  from: number; // от скольких листов
  rate: number; // доля скидки 0..1
  label: string;
};

export const DISCOUNT_TIERS: DiscountTier[] = [
  { from: 0, rate: 0, label: "до 50 листов" },
  { from: 50, rate: 0.05, label: "от 50 листов" },
  { from: 100, rate: 0.1, label: "от 100 листов" },
  { from: 300, rate: 0.15, label: "от 300 листов" },
  { from: 1000, rate: 0.2, label: "от 1000 листов" },
];

export function discountForVolume(sheets: number): DiscountTier {
  let tier = DISCOUNT_TIERS[0];
  for (const t of DISCOUNT_TIERS) {
    if (sheets >= t.from) tier = t;
  }
  return tier;
}

/* ---------------------------------------------------------------
   Позиция заказа и расчёт
   --------------------------------------------------------------- */
export type LineItem = {
  serviceId: string;
  quantity: number;
  variantId?: string;
  formatId?: string;
  addonIds?: string[];
};

export type LineResult = {
  serviceId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  sheetsForVolume: number;
  details: string[];
};

export function unitPriceFor(item: LineItem): { unitPrice: number; details: string[] } {
  const svc = SERVICE_MAP[item.serviceId];
  if (!svc) return { unitPrice: 0, details: [] };
  const details: string[] = [];

  // Базовая цена: из variant (если есть) либо basePrice
  let price = svc.basePrice;
  if (svc.variants?.length) {
    const v = svc.variants.find((x) => x.id === item.variantId) ?? svc.variants[0];
    price = v.price;
    details.push(v.label);
  }

  // Множитель формата
  if (svc.formats?.length) {
    const f = svc.formats.find((x) => x.id === item.formatId) ?? svc.formats[0];
    price *= f.price;
    if (f.id !== svc.formats[0].id) details.push(f.label);
    else details.push(f.label);
  }

  // Доп. услуги (складываются к цене за единицу)
  if (svc.addons?.length && item.addonIds?.length) {
    for (const a of svc.addons) {
      if (item.addonIds.includes(a.id)) {
        price += a.price;
        details.push(a.label);
      }
    }
  }

  return { unitPrice: round2(price), details };
}

export function computeLine(item: LineItem): LineResult {
  const svc = SERVICE_MAP[item.serviceId];
  const { unitPrice, details } = unitPriceFor(item);
  const qty = Math.max(0, Math.floor(item.quantity || 0));
  const subtotal = round2(unitPrice * qty);
  return {
    serviceId: item.serviceId,
    name: svc?.name ?? item.serviceId,
    unit: svc?.unit ?? "шт.",
    quantity: qty,
    unitPrice,
    subtotal,
    sheetsForVolume: svc?.countsToVolume ? qty : 0,
    details,
  };
}

export type OrderCalculation = {
  lines: LineResult[];
  gross: number;
  sheets: number;
  discount: DiscountTier;
  discountAmount: number;
  total: number;
};

export function calculateOrder(items: LineItem[]): OrderCalculation {
  const lines = items.map(computeLine).filter((l) => l.quantity > 0);
  const gross = round2(lines.reduce((s, l) => s + l.subtotal, 0));
  const sheets = lines.reduce((s, l) => s + l.sheetsForVolume, 0);
  const discount = discountForVolume(sheets);
  const discountAmount = round2(gross * discount.rate);
  const total = round2(gross - discountAmount);
  return { lines, gross, sheets, discount, discountAmount, total };
}

/* ---------------------------------------------------------------
   Утилиты
   --------------------------------------------------------------- */
export function newLineItem(serviceId: string): LineItem {
  const svc = SERVICE_MAP[serviceId];
  return {
    serviceId,
    quantity: svc?.countsToVolume ? 50 : 1,
    variantId: svc?.variants?.[0]?.id,
    formatId: svc?.formats?.[0]?.id,
    addonIds: [],
  };
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatPrice(n: number): string {
  return `${n.toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${CURRENCY}`;
}
