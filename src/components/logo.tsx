import { SITE } from "@/lib/config";

/* Плейсхолдер-логотип. Заказчик заменяет на свой (ТЗ: логотип есть).
   Знак — стилизованный оттиск/лист с загнутым углом на жёлтом квадрате. */
export function Logo({
  className = "",
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-yellow shadow-[0_2px_0_0_var(--color-yellow-deep)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 3h8l4 4v14a0 0 0 0 1 0 0H6a0 0 0 0 1 0 0V3Z"
            fill="var(--color-ink)"
          />
          <path d="M14 3v4h4" fill="var(--color-yellow-deep)" />
          <path
            d="M8.5 12.5h7M8.5 15.5h7M8.5 9.5h3"
            stroke="var(--color-yellow)"
            strokeWidth="1.4"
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
