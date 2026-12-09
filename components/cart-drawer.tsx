"use client"

import * as Dialog from "@radix-ui/react-dialog"

import { X, Plus, Minus, Trash2, MessageCircle, ShoppingCart, Banknote, CreditCard, Truck } from "lucide-react"
import { ProductPhoto } from "./product-photo"
import { findProductByName, getProductPhoto } from "@/lib/products"
import { useCart } from "./cart-context"
import { useEffect, useState } from "react"
import { commerceEvent } from "@/lib/commerce-events"
import { RECEIPT_STORAGE_KEY } from "@/lib/payment-receipt"
import { MAX_CART_QUANTITY } from "@/lib/cart-limits"
import {
  SHIPPING_OPTIONS,
  formatPrice,
  getShippingOption,
  mercadoPagoSurcharge,
  parsePrice,
  type ShippingId,
} from "@/lib/pricing"

type PaymentMethod = "efectivo" | "mercadopago"

export function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, clearCart, totalItems } =
    useCart()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("efectivo")
  const [shippingId, setShippingId] = useState<ShippingId>("rosario")
  const [isPaying, setIsPaying] = useState(false)
  const [payError, setPayError] = useState("")
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" })
  const [onlineAvailable, setOnlineAvailable] = useState<boolean | null>(null)
  useEffect(() => {
    if (!isCartOpen) return
    commerceEvent("view_cart", { quantity: totalItems })
    const controller = new AbortController()
    fetch("/api/checkout", { signal: controller.signal }).then(r => r.json()).then(data => setOnlineAvailable(data.available === true)).catch(() => {})
    return () => controller.abort()
  }, [isCartOpen])

  if (!isCartOpen) return null

  const shipping = getShippingOption(shippingId)
  const subtotal = items.reduce((sum, item) => sum + parsePrice(item.priceEfectivo) * item.quantity, 0)
  const surcharge = paymentMethod === "mercadopago" ? mercadoPagoSurcharge(subtotal) : 0
  const shippingCost = shipping?.cost ?? 0
  const needsShippingQuote = shippingId === "otro"
  const total = subtotal + surcharge + shippingCost

  const buildWhatsAppMessage = () => {
    const methodLabel = paymentMethod === "efectivo" ? "Efectivo/Transferencia" : "Mercado Pago"
    let msg = `Hola! Me gustaria hacer el siguiente pedido:\n\n`
    msg += `Metodo de pago: ${methodLabel}\n`
    msg += `Destino: ${shipping?.label ?? "A consultar"}\n\n`
    if (customer.name.trim()) msg += `Nombre: ${customer.name.trim()}\n`
    if (customer.phone.trim()) msg += `Teléfono: ${customer.phone.trim()}\n`
    if (customer.address.trim()) msg += `Dirección: ${customer.address.trim()}\n\n`
    items.forEach((item, i) => {
      msg += `${i + 1}. ${item.name}`
      if (item.color) msg += ` (${item.color})`
      msg += ` x${item.quantity}`
      msg += ` - ${item.priceEfectivo} c/u\n`
    })
    msg += `\nSubtotal: ${formatPrice(subtotal)}`
    if (surcharge > 0) msg += `\nRecargo Mercado Pago (5%): ${formatPrice(surcharge)}`
    if (needsShippingQuote) {
      msg += `\nEnvío: Via Cargo a consultar`
    } else {
      msg += `\nEnvío ${shipping?.label}: ${shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}`
    }
    msg += `\n${needsShippingQuote ? "Productos (envío a confirmar)" : "Total"}: ${formatPrice(total)}`
    msg += "\n\nAguardo confirmacion. Gracias!"
    return encodeURIComponent(msg)
  }

  const whatsappLink = `https://wa.me/543412714029?text=${buildWhatsAppMessage()}`
  const shippingWhatsApp =
    "https://wa.me/543412714029?text=" +
    encodeURIComponent("Hola! Quiero consultar el costo de envío por Via Cargo para el resto del país.")

  const handleMercadoPago = async () => {
    setPayError("")
    if (needsShippingQuote) { setPayError("Primero confirmá el envío por WhatsApp."); return }
    if (customer.name.trim().length < 2 || customer.phone.replace(/\D/g, "").length < 7 || customer.address.trim().length < 5) {
      setPayError("Completá tu nombre, teléfono y dirección para coordinar la entrega.")
      return
    }
    commerceEvent("begin_checkout", { quantity: totalItems, total, shipping: shippingId })
    setIsPaying(true)
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            name: item.name,
            color: item.color,
            quantity: item.quantity,
          })),
          shipping: shippingId,
          customer,
        }),
      })
      const data = (await response.json()) as { checkoutUrl?: string; error?: string; orderId?: string; token?: string }
      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || "No se pudo iniciar el pago")
      }
      try { sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify({ orderId: data.orderId, token: data.token })) } catch {}
      window.location.href = data.checkoutUrl
    } catch (error) {
      setPayError(error instanceof Error ? error.message : "No se pudo iniciar el pago")
      setIsPaying(false)
    }
  }

  return (
    <Dialog.Root open onOpenChange={setIsCartOpen}>
      <Dialog.Portal>
      <Dialog.Overlay
        className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-6 w-6 text-primary" />
            <Dialog.Title className="text-lg font-bold text-foreground">Tu carrito</Dialog.Title>
            {totalItems > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <ShoppingCart className="h-14 w-14 text-primary/40" />
              <p className="text-lg font-semibold text-foreground">Tu carrito está vacío</p>
              <p className="text-xs text-muted-foreground/70">
                Agregá productos para pagar con Mercado Pago o enviar el pedido por WhatsApp
              </p>
              <a href="/#productos" onClick={() => setIsCartOpen(false)} className="shop-button mt-3">Ver productos</a>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                const product = findProductByName(item.name)
                const photo = product ? getProductPhoto(product, item.color) : null
                const unitPrice = parsePrice(item.priceEfectivo)
                const displayPrice =
                  paymentMethod === "mercadopago"
                    ? formatPrice(unitPrice + mercadoPagoSurcharge(unitPrice))
                    : item.priceEfectivo
                return (
                  <li
                    key={`${item.name}-${item.color}`}
                    className="flex gap-3 rounded-xl border border-border bg-secondary/50 p-3.5"
                  >
                    {photo && <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-white"><ProductPhoto photo={photo} sizes="80px" className="p-1" /></div>}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                      {item.color && (
                        <p className="mt-0.5 text-xs text-muted-foreground">Color: {item.color}</p>
                      )}
                      <div className="mt-1.5">
                        <span className="text-sm font-bold text-primary">
                          {displayPrice}
                          <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                            c/u
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <button
                        onClick={() => removeItem(item.name, item.color)}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQuantity(item.name, item.color, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-secondary"
                          aria-label="Reducir cantidad"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[1.5rem] text-center text-sm font-bold text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.name, item.color, item.quantity + 1)}
                          disabled={item.quantity >= MAX_CART_QUANTITY}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-secondary"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        {items.length > 0 && (
          <div className="mt-6 border-t border-border pt-5">
            <p className="mb-4 text-xs leading-relaxed text-muted-foreground">Entrega inmediata. Coordinamos día y horario por WhatsApp. Para más de 20 unidades por producto, consultanos.</p>
            <p className="mb-3 text-sm font-semibold text-foreground">Método de pago:</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPaymentMethod("efectivo")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                  paymentMethod === "efectivo"
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                <Banknote className="h-4 w-4" />
                Efectivo / Transf.
              </button>
              <button
                onClick={() => setPaymentMethod("mercadopago")}
                disabled={onlineAvailable !== true || needsShippingQuote}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  paymentMethod === "mercadopago"
                    ? "bg-[#009ee3] text-white shadow-md"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                Mercado Pago
              </button>
            </div>

            {onlineAvailable === false && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">El pago online estará disponible próximamente. Podés finalizar tu compra por WhatsApp.</p>}
            {needsShippingQuote && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Para el resto del país confirmamos el costo del envío antes de pagar.</p>}
            <details open={paymentMethod === "mercadopago" || undefined} className="mt-5 rounded-lg border border-border p-3">
              <summary className="cursor-pointer text-sm font-semibold">Datos para tu entrega {paymentMethod === "efectivo" && <span className="text-xs font-normal text-muted-foreground">(opcional)</span>}</summary>
            <fieldset className="mt-4 space-y-3">
              <legend className="sr-only">Datos para tu entrega</legend>
              {([{ key: "name", label: "Nombre y apellido", autoComplete: "name", type: "text" }, { key: "phone", label: "Teléfono de contacto", autoComplete: "tel", type: "tel" }, { key: "address", label: "Dirección de entrega", autoComplete: "street-address", type: "text" }] as const).map(field => <label key={field.key} className="block text-xs font-medium">{field.label}<input value={customer[field.key]} onChange={e => setCustomer(prev => ({ ...prev, [field.key]: e.target.value }))} autoComplete={field.autoComplete} type={field.type} maxLength={field.key === "address" ? 250 : field.key === "name" ? 100 : 30} required={paymentMethod === "mercadopago"} className="mt-1.5 block w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm" /></label>)}
            </fieldset>
            <p className="mt-3 text-xs text-muted-foreground">Usamos estos datos para coordinar tu entrega.</p>
            </details>

            <p className="mb-3 mt-5 text-sm font-semibold text-foreground">Destino de envío:</p>
            <div className="grid grid-cols-2 gap-2">
              {SHIPPING_OPTIONS.map((option) => {
                const isActive = shippingId === option.id
                return (
                  <button
                    key={option.id}
                    onClick={() => { setShippingId(option.id); if (option.id === "otro") setPaymentMethod("efectivo") }}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="block text-[11px] font-medium">{option.hint}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        </div>

        {items.length > 0 && (
          <div className="border-t border-border px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {totalItems} {totalItems === 1 ? "producto" : "productos"}
              </span>
              <button
                onClick={clearCart}
                className="text-xs font-medium text-muted-foreground underline transition-colors hover:text-destructive"
              >
                Vaciar carrito
              </button>
            </div>

            <div className="mb-4 space-y-1.5 rounded-xl bg-primary/10 p-4 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {surcharge > 0 && (
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Recargo Mercado Pago (5%)</span>
                  <span>{formatPrice(surcharge)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Envío {shipping?.label}</span>
                <span>{needsShippingQuote ? "A consultar" : shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-foreground">{needsShippingQuote ? "Productos, sin envío:" : "Total:"}</span>
                <span className="text-2xl font-extrabold text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            {needsShippingQuote && (
              <p className="mb-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                El resto del país se envía por Via Cargo. El costo se confirma por WhatsApp.
              </p>
            )}

            {payError && (
              <p role="alert" className="mb-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {payError}
              </p>
            )}

            {paymentMethod === "mercadopago" ? (
              <>
                <button
                  onClick={handleMercadoPago}
                  disabled={isPaying}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#009ee3] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#009ee3]/20 transition-all hover:brightness-110 disabled:opacity-70"
                >
                  <CreditCard className="h-5 w-5" />
                  {isPaying ? "Conectando con Mercado Pago..." : `Pagar ${formatPrice(total)}`}
                </button>
                {needsShippingQuote && (
                  <a
                    href={shippingWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Consultar envío Via Cargo
                  </a>
                )}
              </>
            ) : (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => { commerceEvent("whatsapp_order", { quantity: totalItems, total, shipping: shippingId }); setIsCartOpen(false) }}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#25d366] px-4 py-3.5 text-sm font-bold text-[#fff] shadow-lg shadow-[#25d366]/20 transition-all hover:shadow-xl hover:brightness-110"
              >
                <MessageCircle className="h-5 w-5" />
                Enviar pedido por WhatsApp
              </a>
            )}

            <p className="mt-2.5 text-center text-[10px] leading-relaxed text-muted-foreground">
              {paymentMethod === "mercadopago"
                ? "Vas a completar el pago en Mercado Pago y volvés a esta web"
                : "Se abrira WhatsApp con el detalle de tu pedido para confirmar con el vendedor"}
            </p>
          </div>
        )}
      </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
