import type { ReactNode } from "react";
import { Container, Eyebrow } from "./ui";

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-paper-2">
      <div className="pointer-events-none absolute inset-0 paper-grid" aria-hidden />
      <Container className="relative py-14 sm:py-18">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        {lead && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">{lead}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  );
}
