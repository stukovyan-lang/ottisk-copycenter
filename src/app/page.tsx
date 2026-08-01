import Link from "next/link";
import { Container, Button, Eyebrow } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import {
  IconArrow,
  IconBolt,
  IconShield,
  IconUpload,
  IconCalc,
  IconCheck,
  IconClock,
  IconTruck,
  IconWallet,
  ICONS_BY_SERVICE,
} from "@/components/icons";
import { SERVICES, DISCOUNT_TIERS, formatPrice, CURRENCY } from "@/lib/pricing";
import { SITE } from "@/lib/config";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <ServicesSection />
      <HowItWorks />
      <DiscountBanner />
      <WhyUs />
      <DeliverySection />
      <FinalCta />
    </>
  );
}

/* ---------------------------------------------------------------- Hero */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-paper">
      <div className="pointer-events-none absolute inset-0 paper-grid opacity-40" aria-hidden />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-yellow-soft blur-3xl"
        aria-hidden
      />
      <Container className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink-2">
              <span className="h-2 w-2 rounded-full bg-ok" />
              Готовность в день обращения · {SITE.city}
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 font-display text-[2.6rem] font-bold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              Печать и копирование
              <br />
              <span className="mark">без очередей</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
              Копицентр «{SITE.brand}»: чёрно-белая и цветная печать, копирование,
              сканирование, брошюровка и ламинирование. Рассчитайте стоимость и оформите заказ
              с загрузкой файла онлайн.
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/calculator" size="lg">
                Рассчитать заказ
                <IconArrow width={18} height={18} />
              </Button>
              <Button href="/services" size="lg" variant="outline">
                Услуги и цены
              </Button>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-8">
              <Stat
                value={`${formatPrice(SERVICES[0].basePrice).replace(CURRENCY, "").trim()} ${CURRENCY}`}
                label="печать A4 ч/б"
              />
              <Stat value="до −20%" label="скидка за объём" />
              <Stat value="7 услуг" label="под одной крышей" />
            </dl>
          </Reveal>
        </div>

        {/* Визуальная карточка-квитанция */}
        <Reveal delay={200} className="relative">
          <HeroCard />
        </Reveal>
      </Container>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-2xl font-bold text-ink tnum">{value}</dt>
      <dd className="mt-1 text-xs leading-tight text-ink-3">{label}</dd>
    </div>
  );
}

function HeroCard() {
  const rows = [
    { name: "Печать ч/б, A4", qty: "120 л.", sum: "12.00" },
    { name: "Печать цветная, A4", qty: "8 л.", sum: "4.00" },
    { name: "Брошюровка", qty: "2 шт.", sum: "4.00" },
  ];
  return (
    <div className="relative mx-auto max-w-sm">
      <div
        className="absolute -left-4 -top-4 h-full w-full rounded-2xl border border-line bg-paper-2"
        aria-hidden
      />
      <div className="relative rounded-2xl border border-ink bg-paper p-6 shadow-pop">
        <div className="flex items-center justify-between border-b border-dashed border-line pb-4">
          <span className="font-display text-sm font-semibold text-ink">Ваш заказ</span>
          <span className="rounded-full bg-yellow px-2.5 py-1 text-xs font-semibold text-ink">
            −10% объём
          </span>
        </div>
        <div className="space-y-3 py-4">
          {rows.map((r) => (
            <div key={r.name} className="flex items-baseline justify-between text-sm">
              <span className="text-ink-2">
                {r.name} <span className="text-ink-3 tnum">· {r.qty}</span>
              </span>
              <span className="tnum font-medium text-ink">
                {r.sum} {CURRENCY}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-baseline justify-between border-t border-dashed border-line pt-4">
          <span className="font-display font-semibold text-ink">Итого</span>
          <span className="tnum font-display text-2xl font-bold text-ink">18.00 {CURRENCY}</span>
        </div>
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-yellow-soft px-3 py-2.5 text-xs text-ink-2">
          <IconClock width={15} height={15} className="text-yellow-deep" />
          Готово к самовывозу сегодня к 16:00
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Marquee */
function Marquee() {
  const words = [
    "Печать ч/б",
    "Цветная печать",
    "Копирование",
    "Сканирование",
    "Брошюровка",
    "Ламинирование",
    "Переплёт",
    "Визитки",
  ];
  const line = [...words, ...words];
  return (
    <div className="border-y border-line bg-ink py-4">
      <div className="marquee-track">
        {line.map((w, i) => (
          <span key={i} className="flex items-center whitespace-nowrap px-6">
            <span className="font-display text-lg font-semibold text-paper">{w}</span>
            <span className="ml-6 h-1.5 w-1.5 rounded-full bg-yellow" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Services */
function ServicesSection() {
  return (
    <Container className="py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Услуги</Eyebrow>
          <h2 className="mt-3 max-w-xl font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Всё для документов в одном месте
          </h2>
        </div>
        <Link
          href="/services"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink"
        >
          Смотреть весь прайс
          <IconArrow
            width={16}
            height={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.filter((s) => s.id !== "other").map((s, i) => {
          const Icon = ICONS_BY_SERVICE[s.id];
          const price = s.variants?.length
            ? Math.min(...s.variants.map((v) => v.price))
            : s.basePrice;
          return (
            <Reveal key={s.id} delay={i * 60}>
              <Link
                href="/calculator"
                className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-6 transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-card"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-yellow-soft text-ink transition-colors group-hover:bg-yellow">
                  <Icon width={24} height={24} />
                </span>
                <h3 className="mt-5 flex items-center gap-2 font-display text-lg font-semibold text-ink">
                  {s.name}
                  {s.popular && (
                    <span className="rounded-full bg-yellow px-2 py-0.5 text-[0.6rem] font-bold uppercase text-ink">
                      хит
                    </span>
                  )}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-2">{s.short}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="tnum font-display text-base font-semibold text-ink">
                    от {formatPrice(price)}
                  </span>
                  <span className="text-xs text-ink-3">за {s.unit}</span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </Container>
  );
}

/* ---------------------------------------------------------------- How it works */
function HowItWorks() {
  const steps = [
    {
      icon: IconCalc,
      title: "Рассчитайте",
      text: "Соберите заказ в калькуляторе — цена и скидка за объём считаются сразу.",
    },
    {
      icon: IconUpload,
      title: "Загрузите файл",
      text: "Прикрепите документ прямо на сайте или принесите на флешке.",
    },
    {
      icon: IconBolt,
      title: "Мы напечатаем",
      text: "Заказ поступает оператору мгновенно. Проверяем файл и печатаем.",
    },
    {
      icon: IconTruck,
      title: "Заберите",
      text: "Самовывоз или наложенный платёж. Оплата при получении.",
    },
  ];
  return (
    <section className="border-y border-line bg-paper-2">
      <Container className="py-20">
        <div className="text-center">
          <Eyebrow>Как это работает</Eyebrow>
          <h2 className="mx-auto mt-3 max-w-xl font-display text-3xl font-bold text-ink sm:text-4xl">
            Заказ онлайн за четыре шага
          </h2>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 80}>
              <div className="relative">
                <span className="font-display text-5xl font-bold text-line-strong tnum">
                  0{i + 1}
                </span>
                <span className="mt-3 grid h-12 w-12 place-items-center rounded-xl bg-ink text-paper">
                  <s.icon width={22} height={22} />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- Discount banner */
function DiscountBanner() {
  return (
    <Container className="py-20">
      <div className="overflow-hidden rounded-3xl border border-ink bg-ink text-paper">
        <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <span className="eyebrow" style={{ color: "var(--color-yellow)" }}>
              — Выгода за объём
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Печатаете много? <span className="text-yellow">Платите меньше.</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-paper/70">
              Скидка применяется автоматически прямо в калькуляторе — чем больше листов в заказе,
              тем ниже итоговая цена.
            </p>
            <div className="mt-7">
              <Button href="/calculator" size="lg">
                Собрать заказ
                <IconArrow width={18} height={18} />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {DISCOUNT_TIERS.filter((t) => t.rate > 0).map((t) => (
              <div
                key={t.from}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <p className="tnum font-display text-3xl font-bold text-yellow">
                  −{Math.round(t.rate * 100)}%
                </p>
                <p className="mt-1 text-sm text-paper/70">{t.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}

/* ---------------------------------------------------------------- Why us */
function WhyUs() {
  const items = [
    {
      icon: IconClock,
      title: "Быстро",
      text: "Большинство заказов готовим в день обращения, срочные — за 15 минут.",
    },
    {
      icon: IconWallet,
      title: "Честные цены",
      text: "Полный прайс открыто на сайте. Никаких «скрытых» цен и наценок на месте.",
    },
    {
      icon: IconShield,
      title: "Качество печати",
      text: "Профессиональное оборудование, плотная бумага, точная цветопередача.",
    },
    {
      icon: IconUpload,
      title: "Онлайн-заказ",
      text: "Загрузите файл на сайте — заберёте готовое, не тратя время в очереди.",
    },
  ];
  return (
    <Container className="py-10 pb-20">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <Eyebrow>Почему «{SITE.brand}»</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Копицентр, которому удобно доверять рутину
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-ink-2">
            Мы сделали заказ печати таким же простым, как отправить сообщение. Считаем, загружаем,
            печатаем — вы просто забираете результат.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 60}>
              <div className="flex h-full gap-4 rounded-2xl border border-line bg-paper p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-yellow-soft text-ink">
                  <it.icon width={22} height={22} />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-ink">{it.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{it.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Container>
  );
}

/* ---------------------------------------------------------------- Delivery */
function DeliverySection() {
  const map = { pickup: IconTruck, cod: IconWallet } as const;
  return (
    <section className="border-t border-line bg-paper-2">
      <Container className="py-16">
        <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-center">
          <div>
            <Eyebrow>Получение и оплата</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink">
              Оплата — при получении
            </h2>
            <p className="mt-3 max-w-md text-ink-2">
              Онлайн-оплата не нужна. Выберите удобный способ получения заказа.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {SITE.delivery.map((d) => {
              const Icon = map[d.id as keyof typeof map];
              return (
                <div key={d.id} className="rounded-2xl border border-line bg-paper p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-yellow text-ink">
                    <Icon width={22} height={22} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{d.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{d.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- Final CTA */
function FinalCta() {
  return (
    <Container className="py-20">
      <div className="relative overflow-hidden rounded-3xl border border-yellow-deep bg-yellow px-8 py-14 text-center sm:px-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-ink) 1px, transparent 1px), linear-gradient(90deg, var(--color-ink) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          aria-hidden
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Рассчитайте и оформите заказ прямо сейчас
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-ink/70">
            Это займёт пару минут. Мы перезвоним для подтверждения и напечатаем в срок.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/order" size="lg" variant="dark">
              Оформить заказ
              <IconArrow width={18} height={18} />
            </Button>
            <Button
              href="/calculator"
              size="lg"
              variant="outline"
              className="!border-ink bg-transparent hover:!bg-ink/5"
            >
              Открыть калькулятор
            </Button>
          </div>
          <ul className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink/80">
            {["Без предоплаты", "Готовность в день заказа", "Скидки за объём"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <IconCheck width={16} height={16} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  );
}
