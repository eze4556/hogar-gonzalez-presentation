"use client"

import { useEffect, useMemo, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { X, Truck, ShoppingCart, Check, MessageCircle, Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { useCart } from "./cart-context"
import { ProductPhoto } from "./product-photo"
import { TableMarketplaceOption } from "./table-marketplace-option"
import { getComboSavings, getProductPhoto, type Product } from "@/lib/products"
import { formatPrice, mercadoPagoTotal, parsePrice } from "@/lib/pricing"
import { MAX_CART_QUANTITY } from "@/lib/cart-limits"
import { commerceEvent } from "@/lib/commerce-events"

export function ProductDetailModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addItem } = useCart()
  const [color, setColor] = useState(product.colors?.[0] ?? "")
  const [quantity, setQuantity] = useState(1)
  const [index, setIndex] = useState(0)
  const combo = getComboSavings(product)
  const gallery = useMemo(() => {
    const primary = getProductPhoto(product, color)
    return [primary, ...(product.gallery ?? []).filter(p => p.src !== primary.src)]
  }, [product, color])
  useEffect(() => { commerceEvent("view_product", { product: product.name, category: product.category }) }, [product.name, product.category])
  const consult = "https://wa.me/543412714029?text=" + encodeURIComponent("Hola, quiero consultar disponibilidad y medidas de " + product.name + " en " + color + ".")
  const photo = gallery[index] ?? gallery[0]
  return <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[80] bg-foreground/50 backdrop-blur-sm" />
      <Dialog.Content className="fixed inset-x-3 top-[50%] z-[90] mx-auto max-h-[92dvh] max-w-5xl translate-y-[-50%] overflow-y-auto rounded-2xl bg-white shadow-2xl sm:inset-x-6">
        <Dialog.Close aria-label="Cerrar detalle" className="absolute right-3 top-3 z-10 rounded-full border border-border bg-white p-2.5 shadow-sm"><X size={19} /></Dialog.Close>
        <div className="grid lg:grid-cols-2">
          <div className="min-w-0 bg-[#f2f5fa] p-4 sm:p-6">
            <div className="relative flex aspect-square items-center overflow-hidden rounded-xl bg-white">
              <ProductPhoto photo={photo} className="p-3" sizes="(max-width:1024px) 95vw, 50vw" priority />
              {gallery.length > 1 && <><button onClick={() => setIndex(i => (i + gallery.length - 1) % gallery.length)} aria-label="Imagen anterior" className="absolute left-2 top-1/2 rounded-full border border-border bg-white p-2"><ChevronLeft size={18} /></button><button onClick={() => setIndex(i => (i + 1) % gallery.length)} aria-label="Siguiente imagen" className="absolute right-2 top-1/2 rounded-full border border-border bg-white p-2"><ChevronRight size={18} /></button></>}
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground" aria-live="polite">{photo.alt}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{gallery.map((p,i) => <button key={p.src + i} onClick={() => setIndex(i)} aria-label={p.alt} aria-pressed={index === i} className={`relative h-16 w-20 overflow-hidden rounded-lg border-2 bg-white ${index === i ? "border-primary" : "border-transparent"}`}><ProductPhoto photo={p} sizes="80px" className="p-1" /></button>)}</div>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold text-primary"><Truck size={16} />Envío gratis en Rosario</p>
          </div>
          <div className="space-y-5 p-5 sm:p-8">
            <p className="pr-8 text-[10px] font-bold uppercase tracking-[.17em] text-primary">Gonzalez · Fabricación propia</p>
            <Dialog.Title className="pr-6 text-2xl font-extrabold tracking-tight sm:text-3xl">{product.name}</Dialog.Title>
            <Dialog.Description className="text-base leading-relaxed text-slate-700">{product.description}</Dialog.Description>
            <section className="rounded-lg border border-slate-200 bg-slate-50 p-4" aria-label="Materiales y medidas"><h3 className="text-base font-bold text-slate-900">Materiales y medidas</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-800">{product.specs.map(s => <li key={s}>{s}</li>)}</ul></section>
            <div className="flex flex-wrap gap-2">{product.benefits.map(b => <span key={b} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{b}</span>)}</div>
            {combo && <div className="rounded-xl border border-primary/15 bg-primary/5 p-4"><p className="text-sm font-bold text-primary">El juego te ahorra {formatPrice(combo.saving)}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Incluye 1 mesa + 2 sillas. Por separado: {formatPrice(combo.separate)}. Comparación al precio de efectivo o transferencia.</p></div>}
            <div><p className="text-3xl font-extrabold tracking-tight">{product.priceEfectivo}</p><p className="mt-1 text-xs text-muted-foreground">Efectivo o transferencia · Precio por {combo ? "juego completo" : "unidad"}</p><p className="mt-2 text-sm text-muted-foreground">Mercado Pago: <strong>{formatPrice(mercadoPagoTotal(parsePrice(product.priceEfectivo)))}</strong> (+5%)</p></div>
            <div><p className="mb-2 text-sm font-semibold">Color: {color}</p><div className="flex flex-wrap gap-2">{product.colors?.map(c => <button key={c} onClick={() => { setColor(c); setIndex(0) }} aria-pressed={c === color} className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm ${c === color ? "border-primary bg-primary/5 font-bold text-primary" : "border-border"}`}><span className="h-3 w-3 rounded-full border border-gray-300" style={{background:c === "Blanco" ? "#fff" : c === "Azul" ? "#3067b3" : "#292a27"}} />{c}{c === color && <Check size={14} />}</button>)}</div></div>
            <div className="flex flex-col gap-3 sm:flex-row"><div className="flex items-center justify-between rounded-lg border border-border"><button disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1,q-1))} aria-label="Reducir cantidad" className="p-3 disabled:opacity-30"><Minus size={16} /></button><span className="w-8 text-center text-sm font-bold">{quantity}</span><button disabled={quantity >= MAX_CART_QUANTITY} onClick={() => setQuantity(q => Math.min(MAX_CART_QUANTITY,q+1))} aria-label="Aumentar cantidad" className="p-3 disabled:opacity-30"><Plus size={16} /></button></div><button onClick={() => { for(let i=0;i<quantity;i++) addItem({name:product.name,color,priceEfectivo:product.priceEfectivo,priceTarjeta:product.priceTarjeta}); onClose() }} className="shop-button flex-1 justify-center"><ShoppingCart size={18} />Agregar al carrito</button></div>
            {product.category === "mesas" && <TableMarketplaceOption />}
            <div className="border-t border-border pt-4"><p className="flex items-center gap-1.5 text-sm font-semibold text-primary"><Check size={15} />Entrega inmediata</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Coordinamos el envío según tu destino. Consultá disponibilidad del color y condiciones de entrega.</p></div>
            <a href={consult} target="_blank" rel="noopener noreferrer" onClick={() => commerceEvent("product_inquiry", { product: product.name })} className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><MessageCircle size={17} />Consultar por este producto</a>
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
