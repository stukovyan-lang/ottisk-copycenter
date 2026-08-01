import Link from "next/link";
import { NAV, SITE } from "@/lib/config";
import { Logo } from "./logo";
import { IconPin, IconClock, IconPhone } from "./icons";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-2">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-2">
            {SITE.description}
          </p>
          <a
            href={`tel:${SITE.phoneHref}`}
            className="mt-5 inline-flex items-center gap-2 text-lg font-semibold text-ink transition-colors hover:text-yellow-deep"
          >
            <IconPhone width={18} height={18} />
            <span className="tnum">{SITE.phone}</span>
          </a>
        </div>

        <div>
          <h3 className="eyebrow mb-4">Разделы</h3>
          <ul className="space-y-2.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="text-sm text-ink-2 transition-colors hover:text-ink"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/dashboard"
                className="text-sm text-ink-3 transition-colors hover:text-ink"
              >
                Кабинет владельца
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4">Контакты</h3>
          <ul className="space-y-3 text-sm text-ink-2">
            <li className="flex gap-2.5">
              <IconPin width={17} height={17} className="mt-0.5 shrink-0 text-yellow-deep" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex gap-2.5">
              <IconClock width={17} height={17} className="mt-0.5 shrink-0 text-yellow-deep" />
              <span>
                {SITE.hours.map((h) => (
                  <span key={h.days} className="block">
                    {h.days}: {h.time}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-2 px-5 py-6 text-xs text-ink-3 sm:flex-row sm:items-center sm:px-8">
          <p>
            © {new Date().getFullYear()} {SITE.brandFull}. Все права защищены.
          </p>
          <p>
            Цены на сайте являются ориентировочными и не являются публичной офертой.
          </p>
        </div>
      </div>
    </footer>
  );
}
