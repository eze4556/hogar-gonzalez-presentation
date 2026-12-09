import { ShoppingBag, Wallet, Truck } from "lucide-react"

const steps = [
  {
    icon: ShoppingBag,
    title: "1. Elegí el producto",
    text: "Entrá al catálogo, mirá fotos, medidas y color. Agregalo al carrito.",
  },
  {
    icon: Wallet,
    title: "2. Pagá como quieras",
    text: "Transferencia o efectivo al precio de lista. Mercado Pago suma 5% y se ve antes de pagar.",
  },
  {
    icon: Truck,
    title: "3. Recibí el pedido",
    text: "Rosario sin cargo. Baigorria y Gálvez $3.000. El resto del país se coordina por Via Cargo.",
  },
]

export function HowToBuy() {
  return (
    <section id="como-comprar" className="border-y border-border bg-card py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">Así de simple</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Cómo comprar
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            No hace falta crear cuenta. Armás el pedido en la web y lo confirmás por Mercado Pago o WhatsApp.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon
            return (
              <div key={step.title} className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
