import { Container, Button } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-bold text-yellow">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Страница не найдена</h1>
        <p className="mx-auto mt-2 max-w-sm text-ink-2">
          Возможно, ссылка устарела. Вернитесь на главную или соберите заказ в калькуляторе.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href="/">На главную</Button>
          <Button href="/calculator" variant="outline">
            Калькулятор
          </Button>
        </div>
      </div>
    </Container>
  );
}
