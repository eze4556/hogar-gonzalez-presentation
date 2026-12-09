import { Factory, MapPin, Wallet } from "lucide-react"

const highlights = [
  {
    icon: Factory,
    title: "Salen de nuestro taller",
    description: "Somos Gonzalez Distribuidora, de Rosario, Santa Fe. Fabricamos mesas, sillas, percheros y carretas de metal para tu casa o negocio.",
  },
  {
    icon: Wallet,
    title: "Sabés cuánto vas a pagar",
    description: "El precio de lista es transferencia o efectivo. Mercado Pago tiene 5% extra y se muestra en cada ficha.",
  },
  {
    icon: MapPin,
    title: "Envío claro, sin sorpresa",
    description: "Rosario gratis. Baigorria y Gálvez $3.000. Al resto del país lo cotizamos por Via Cargo.",
  },
]

export function FeaturedSection() {
  return (
    <section id="destacados" className="bg-secondary py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <span className="mb-2 inline-block text-sm font-semibold uppercase tracking-wider text-primary">
            Por qué comprar acá
          </span>
          <h2 className="text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Comprá con la información clara
          </h2>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-primary/15 bg-white p-6 sm:flex-row"><div><h3 className="text-lg font-bold">¿Querés equipar tu local o comprar varias unidades?</h3><p className="mt-2 text-sm text-muted-foreground">Contanos qué necesitás y te ayudamos con productos, colores y entrega.</p></div><a href="https://wa.me/543412714029?text=Hola%2C%20quiero%20asesoramiento%20para%20equipar%20mi%20negocio" target="_blank" rel="noopener noreferrer" className="shop-button shrink-0">Hablar con Gonzalez ↗</a></div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex flex-col items-center rounded-2xl border border-border bg-card p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
