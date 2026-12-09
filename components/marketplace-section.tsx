import { ShoppingBag } from "lucide-react"
import { products, getProductPhoto } from "@/lib/products"
import { ProductPhoto } from "./product-photo"
import { TableMarketplaceOption } from "./table-marketplace-option"

export function MarketplaceSection() {
  const table = products.find(product => product.category === "mesas")
  if (!table) return null

  return (
    <section id="mercado-libre" className="bg-white py-10 sm:py-14" aria-labelledby="marketplace-title">
      <div className="store-container">
        <p className="store-label"><ShoppingBag size={18} aria-hidden="true" /> MESA PLEGABLE</p>
        <h2 id="marketplace-title" className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight">También podés comprar por Mercado Libre</h2>
        <div className="mt-6 grid max-w-4xl overflow-hidden rounded-lg border border-border md:grid-cols-2">
          <div className="relative aspect-square bg-white">
            <ProductPhoto photo={getProductPhoto(table, "Negro")} sizes="(max-width: 767px) 100vw, 440px" />
          </div>
          <div className="flex flex-col justify-center bg-[#fffdf0] p-5 sm:p-7">
            <h3 className="text-2xl font-bold">{table.name}</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">Mesa redonda de metal de 60 cm para balcón, jardín o exterior.</p>
            <TableMarketplaceOption />
            <p className="mt-4 text-sm leading-relaxed text-slate-700">Consultá los medios de pago y las condiciones de envío en la publicación.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
