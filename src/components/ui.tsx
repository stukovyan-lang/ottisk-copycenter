import Link from "next/link";
import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
  );
}

type BtnProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "dark" | "outline" | "ghost";
  size?: "md" | "lg";
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
};

const btnBase =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-ring cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";

const variants: Record<string, string> = {
  primary:
    "bg-yellow text-ink border border-yellow-deep hover:bg-yellow-deep shadow-[0_2px_0_0_var(--color-yellow-deep)] hover:shadow-none hover:translate-y-[2px]",
  dark: "bg-ink text-paper border border-ink hover:bg-ink-2",
  outline: "bg-paper text-ink border border-line-strong hover:border-ink hover:bg-paper-2",
  ghost: "bg-transparent text-ink hover:bg-paper-3 border border-transparent",
};

const sizes: Record<string, string> = {
  md: "h-11 px-5 text-[0.95rem] rounded-[10px]",
  lg: "h-13 px-7 text-base rounded-xl",
};

export function Button({
  children,
  href,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  onClick,
  disabled,
  full,
}: BtnProps) {
  const cls = `${btnBase} ${variants[variant]} ${sizes[size]} ${full ? "w-full" : ""} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow inline-flex items-center gap-2">
      <span className="h-px w-6 bg-yellow-deep" aria-hidden />
      {children}
    </span>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium text-ink-2">
      {children}
    </span>
  );
}
