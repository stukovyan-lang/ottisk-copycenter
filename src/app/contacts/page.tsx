import type { Metadata } from "next";
import { Container, Button } from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import {
  IconPin,
  IconClock,
  IconPhone,
  IconTruck,
  IconWallet,
  IconArrow,
} from "@/components/icons";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Контакты",
  description: `Адрес, режим работы и условия получения заказа. ${SITE.address}. Самовывоз или наложенный платёж.`,
};

const deliveryIcons = { pickup: IconTruck, cod: IconWallet } as const;

export default function ContactsPage() {
  const mapQuery = encodeURIComponent(`${SITE.city}, ${SITE.address}`);
  return (
    <>
      <PageHeader
        eyebrow="Контакты"
        title={
          <>
            Как нас <span className="mark">найти</span>
          </>
        }
        lead={`Копицентр «${SITE.brand}» в городе ${SITE.city}. Приходите или оформляйте заказ онлайн — заберёте готовое в удобное время.`}
      />

      <Container className="py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Инфо-карточки */}
          <div className="space-y-4">
            <InfoCard icon={<IconPin width={22} height={22} />} title="Адрес">
              <p className="text-ink">{SITE.address}</p>
              <p className="text-sm text-ink-2">{SITE.addressHint}</p>
            </InfoCard>

            <InfoCard icon={<IconPhone width={22} height={22} />} title="Телефон и связь">
              <a
                href={`tel:${SITE.phoneHref}`}
                className="tnum text-lg font-semibold text-ink hover:text-yellow-deep"
              >
                {SITE.phone}
              </a>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a href={`mailto:${SITE.email}`} className="text-ink-2 hover:text-ink">
                  {SITE.email}
                </a>
                <a
                  href={SITE.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-2 hover:text-ink"
                >
                  Telegram
                </a>
              </div>
            </InfoCard>

            <InfoCard icon={<IconClock width={22} height={22} />} title="Режим работы">
              <ul className="space-y-1">
                {SITE.hours.map((h) => (
                  <li key={h.days} className="flex justify-between gap-4 text-sm">
                    <span className="text-ink-2">{h.days}</span>
                    <span className="tnum font-medium text-ink">{h.time}</span>
                  </li>
                ))}
              </ul>
            </InfoCard>
          </div>

          {/* Карта */}
          <div className="overflow-hidden rounded-2xl border border-line shadow-card">
            <iframe
              title="Карта проезда"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=28.75%2C55.47%2C28.82%2C55.50&layer=mapnik&marker=55.485%2C28.785`}
              className="h-full min-h-[420px] w-full"
              loading="lazy"
            />
            <div className="flex items-center justify-between gap-3 border-t border-line bg-paper px-5 py-4">
              <p className="text-sm text-ink-2">{SITE.address}</p>
              <a
                href={`https://www.openstreetmap.org/search?query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-sm font-medium text-ink underline underline-offset-4"
              >
                Открыть карту
              </a>
            </div>
          </div>
        </div>

        {/* Получение и оплата */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink">Получение и оплата</h2>
          <p className="mt-2 max-w-2xl text-ink-2">
            Онлайн-оплата не требуется — рассчитываетесь при получении заказа.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {SITE.delivery.map((d) => {
              const Icon = deliveryIcons[d.id as keyof typeof deliveryIcons];
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-line bg-paper p-6 shadow-card"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-yellow text-ink">
                    <Icon width={22} height={22} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                    {d.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{d.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center gap-3 rounded-2xl border border-yellow-deep bg-yellow-soft p-6">
          <div className="flex-1">
            <h3 className="font-display text-lg font-semibold text-ink">
              Готовы сделать заказ?
            </h3>
            <p className="text-sm text-ink-2">
              Загрузите файл и рассчитайте стоимость — займёт пару минут.
            </p>
          </div>
          <Button href="/order" size="lg">
            Оформить заказ
            <IconArrow width={18} height={18} />
          </Button>
        </div>
      </Container>
    </>
  );
}

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-paper p-5 shadow-card">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-yellow-soft text-ink">
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="mb-1 font-display text-base font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </div>
  );
}
