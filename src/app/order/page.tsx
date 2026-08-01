import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { OrderForm } from "@/components/order-form";

export const metadata: Metadata = {
  title: "Оформление заказа",
  description:
    "Оформите заказ онлайн: соберите состав, загрузите файл, выберите способ получения. Оплата при получении.",
};

export default function OrderPage() {
  return (
    <>
      <PageHeader
        eyebrow="Оформление заказа"
        title={
          <>
            Оформите заказ <span className="mark">онлайн</span>
          </>
        }
        lead="Соберите состав, загрузите файл и оставьте контакты. После отправки заказ сразу поступит оператору — мы перезвоним для подтверждения."
      />
      <Container className="py-12">
        <OrderForm />
      </Container>
    </>
  );
}
