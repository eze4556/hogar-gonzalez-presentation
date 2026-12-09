import { Truck, MessageCircle, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SHIPPING_OPTIONS } from "@/lib/pricing"

const whatsappUrl =
  "https://wa.me/543412714029?text=Hola%2C%20quiero%20consultar%20por%20un%20env%C3%ADo%20por%20Via%20Cargo"

export function ShippingSection() {
  return (
    <section id="envios" className="bg-primary py-10 sm:py-14">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 text-center sm:px-6">
        <div className="flex items-center gap-3 text-primary-foreground">
          <Truck className="h-8 w-8" />
          <h2 className="text-balance text-2xl font-extrabold sm:text-4xl">Envíos</h2>
        </div>

        <div className="grid w-full gap-3 sm:grid-cols-2">
          {SHIPPING_OPTIONS.map((option) => (
            <div
              key={option.id}
              className="flex items-center justify-between rounded-2xl bg-primary-foreground/10 px-5 py-4 text-left text-primary-foreground"
            >
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">{option.label}</p>
                  <p className="text-sm text-primary-foreground/80">
                    {option.id === "otro" ? "A través de Via Cargo" : "Entrega local"}
                  </p>
                </div>
              </div>
              <p className="text-lg font-extrabold">{option.hint}</p>
            </div>
          ))}
        </div>

        <p className="max-w-2xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
          Rosario sin cargo. Baigorria y Gálvez $3.000. El resto del país se coordina por WhatsApp con Via Cargo.
        </p>
        <Button asChild size="lg" className="bg-card font-bold text-primary hover:bg-card/90">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="mr-2 h-5 w-5" /> Consultá Via Cargo por WhatsApp
          </a>
        </Button>
      </div>
    </section>
  )
}
