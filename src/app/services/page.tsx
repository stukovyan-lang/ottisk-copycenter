import type { Metadata } from "next";
import Link from "next/link";
import { Container, Button, Eyebrow } from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { ICONS_BY_SERVICE, IconArrow, IconCheck } from "@/components/icons";
import {
  SERVICES,
  DISCOUNT_TIERS,
  CURRENCY,
  formatPrice,
  type Service,
} from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Услуги и цены",
  description:
    "Полный прайс-лист копицентра: печать ч/б и цветная, копирование, сканирование, брошюровка, ламинирование. Цены — открыто на сайте.",
};

function priceLabel(s: Service): string {
  if (s.id === "other") return "по запросу";
  if (s.variants?.length) {
    const min = Math.min(...s.variants.map((v) => v.price));
    return `от ${formatPrice(min)}`;
  }
  return `от ${formatPrice(s.basePrice)}`;
}

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Услуги и цены"
        title={
          <>
            Прайс-лист <span className="mark">открыто</span>, без скрытых цен
          </>
        }
        lead="Все цены опубликованы прямо на сайте. Точные позиции и итоговую стоимость подтвердит оператор после проверки файла."
      >
        <Button href="/calculator" size="lg">
          Рассчитать заказ
          <IconArrow width={18} height={18} />
        </Button>
      </PageHeader>

      {/* Прайс-таблица */}
      <Container className="py-12">
        <div className="overflow-hidden rounded-2xl border border-line shadow-card">
          <div className="hidden grid-cols-[1.6fr_1fr_1fr] gap-4 border-b border-line bg-paper-2 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-3 sm:grid">
            <span>Услуга</span>
            <span>Единица</span>
            <span className="text-right">Цена</span>
          </div>
          <div className="divide-y divide-line">
            {SERVICES.map((s, i) => {
              const Icon = ICONS_BY_SERVICE[s.id];
              return (
                <Reveal
                  key={s.id}
                  as="div"
                  delay={i * 40}
                  className="grid grid-cols-1 gap-2 px-5 py-4 transition-colors hover:bg-paper-2 sm:grid-cols-[1.6fr_1fr_1fr] sm:items-center sm:gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-yellow-soft text-ink">
                      <Icon width={20} height={20} />
                    </span>
                    <div>
                      <p className="flex items-center gap-2 font-medium text-ink">
                        {s.name}
                        {s.popular && (
                          <span className="rounded-full bg-yellow px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-ink">
                            хит
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-sm text-ink-2">{s.short}</p>
                      {(s.variants || s.addons) && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {s.variants?.map((v) => (
                            <span
                              key={v.id}
                              className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs text-ink-2 tnum"
                            >
                              {v.label} · {v.price.toFixed(2)} {CURRENCY}
                            </span>
                          ))}
                          {s.addons?.map((a) => (
                            <span
                              key={a.id}
                              className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs text-ink-3 tnum"
                            >
                              {a.label}
                              {a.price > 0 ? ` +${a.price.toFixed(2)}` : " · " + (a.hint ?? "")}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-ink-2 sm:text-ink">
                    <span className="text-ink-3 sm:hidden">Единица: </span>
                    {s.unit}
                  </div>
                  <div className="tnum text-left font-display text-lg font-semibold text-ink sm:text-right">
                    {priceLabel(s)}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-sm text-ink-3">
          Цены ориентировочные и приведены для примера. Единицы измерения и точные значения
          заполняет копицентр. Указанные цены не являются публичной офертой.
        </p>
      </Container>

      {/* Шкала скидок */}
      <section className="border-y border-line bg-ink text-paper">
        <Container className="py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <span className="eyebrow" style={{ color: "var(--color-yellow)" }}>
                — Скидки за объём
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
                Чем больше тираж — <br className="hidden sm:block" />
                <span className="text-yellow">тем ниже цена</span>
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-paper/70">
                Скидка рассчитывается автоматически от количества листов печати, копирования и
                сканирования в заказе. Применяется в калькуляторе и при оформлении.
              </p>
            </div>

            <div className="space-y-3">
              {DISCOUNT_TIERS.filter((t) => t.rate > 0).map((t) => (
                <div
                  key={t.from}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-yellow text-ink">
                      <IconCheck width={18} height={18} />
                    </span>
                    <span className="font-medium">{t.label}</span>
                  </div>
                  <span className="tnum font-display text-2xl font-bold text-yellow">
                    −{Math.round(t.rate * 100)}%
                  </span>
                </div>
              ))}
              <p className="pt-1 text-sm text-paper/50">
                До 50 листов — скидка не применяется.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <Container className="py-16 text-center">
        <Eyebrow>Готовы посчитать?</Eyebrow>
        <h2 className="mx-auto mt-4 max-w-xl font-display text-3xl font-bold text-ink">
          Соберите заказ в калькуляторе и оформите онлайн
        </h2>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href="/calculator" size="lg">
            Открыть калькулятор
            <IconArrow width={18} height={18} />
          </Button>
          <Button href="/order" size="lg" variant="outline">
            Оформить заказ
          </Button>
        </div>
        <p className="mt-4 text-sm text-ink-3">
          Или свяжитесь с нами — поможем подобрать оптимальный вариант.{" "}
          <Link href="/contacts" className="font-medium text-ink underline underline-offset-4">
            Контакты
          </Link>
        </p>
      </Container>
    </>
  );
}
