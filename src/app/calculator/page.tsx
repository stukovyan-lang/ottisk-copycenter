import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { CalculatorView } from "@/components/calculator-view";

export const metadata: Metadata = {
  title: "Калькулятор заказа",
  description:
    "Рассчитайте стоимость печати, копирования и переплёта онлайн. Автоматическая скидка за объём.",
};

export default function CalculatorPage() {
  return (
    <>
      <PageHeader
        eyebrow="Калькулятор"
        title={
          <>
            Рассчитайте заказ <span className="mark">за минуту</span>
          </>
        }
        lead="Добавьте нужные услуги, укажите количество — стоимость и скидка за объём посчитаются автоматически."
      />
      <Container className="py-12">
        <CalculatorView />
      </Container>
    </>
  );
}
