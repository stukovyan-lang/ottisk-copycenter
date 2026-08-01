import { SITE } from "@/lib/config";

/* Плейсхолдер-логотип. Заказчик заменяет на свой (ТЗ: логотип есть).
   Знак — смайлик на жёлтом квадрате (по названию «Смайл»). */
export function Logo({
  className = "",
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-yellow shadow-[0_2px_0_0_var(--color-yellow-deep)]">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="8.5" cy="10" r="1.35" fill="var(--color-ink)" />
          <circle cx="15.5" cy="10" r="1.35" fill="var(--color-ink)" />
          <path
            d="M7 14.5c1.2 1.9 3 2.8 5 2.8s3.8-.9 5-2.8"
            stroke="var(--color-ink)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            {SITE.brand}
          </span>
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.18em] text-ink-3">
            копицентр
          </span>
        </span>
      )}
    </span>
  );
}
