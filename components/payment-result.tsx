"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock3, CircleAlert, LoaderCircle, MessageCircle } from "lucide-react"
import { CART_STORAGE_KEY, type CartItem } from "./cart-context"
import { RECEIPT_STORAGE_KEY, type PaymentReceipt } from "@/lib/payment-receipt"
import { formatPrice } from "@/lib/pricing"
import { commerceEvent } from "@/lib/commerce-events"

type ReceiptData = { id: string; status: string; total: number; shippingLabel: string; items: { name: string; color: string; quantity: number; unitPrice: number }[] }
function consumePurchasedItems(order: ReceiptData) {
  const marker = "gonzalez-confirmed-" + order.id
  try {
    if (localStorage.getItem(marker)) return
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]") as CartItem[]
    if (Array.isArray(cart)) {
      const remaining = cart.map(item => {
        const purchased = order.items.find(p => p.name === item.name && p.color === item.color)
        return { ...item, quantity: item.quantity - (purchased?.quantity ?? 0) }
      }).filter(item => item.quantity > 0)
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(remaining))
    }
    localStorage.setItem(marker, "1")
    commerceEvent("purchase_verified", { total: order.total, currency: "ARS" })
  } catch { /* A storage restriction must not hide a verified payment. */ }
}

export function PaymentResult() {
  const [receipt, setReceipt] = useState<ReceiptData | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const controller = new AbortController()
    const url = new URL(window.location.href)
    let credentials: PaymentReceipt | null = null
    const orderId = url.searchParams.get("order")
    const token = url.searchParams.get("token")
    const paymentId = url.searchParams.get("payment_id") || url.searchParams.get("collection_id")
    if (orderId && token) {
      credentials = { orderId, token }
      try { sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(credentials)) } catch {}
    } else if (!orderId) {
      try { credentials = JSON.parse(sessionStorage.getItem(RECEIPT_STORAGE_KEY) || "null") } catch {}
    }
    // Remove bearer credentials and untrusted provider status from browser history.
    window.history.replaceState(null, "", url.pathname)
    setLoading(true)
    setError("")
    async function refresh(count = 0) {
      if (!credentials?.orderId || !credentials.token) {
        setError("No hay un comprobante de compra para verificar en este navegador. Si ya pagaste, escribinos con tu comprobante de Mercado Pago.")
        setLoading(false)
        return
      }
      try {
        const query = paymentId && count === 0 ? "?payment_id=" + encodeURIComponent(paymentId) : ""
        const response = await fetch("/api/orders/" + encodeURIComponent(credentials.orderId) + query, { headers: { Authorization: "Bearer " + credentials.token }, cache: "no-store", signal: controller.signal })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || "No pudimos consultar tu compra.")
        if (cancelled) return
        setReceipt(data)
        setLoading(false)
        if (data.status === "approved") consumePurchasedItems(data)
        if (data.status === "pending" && count < 12) timer = setTimeout(() => refresh(count + 1), 5000)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "No pudimos consultar tu compra.")
        setLoading(false)
      }
    }
    void refresh()
    return () => { cancelled = true; controller.abort(); if (timer) clearTimeout(timer) }
  }, [attempt])

  const approved = receipt?.status === "approved"
  const reversed = receipt && ["refunded", "charged_back"].includes(receipt.status)
  const rejected = receipt?.status === "rejected"
  const title = loading ? "Verificando tu compra" : error ? "Consultemos tu compra" : approved ? "Tu pago está confirmado" : reversed ? "Tu pago tiene una actualización" : rejected ? "El pago no se completó" : "Tu pago sigue pendiente"
  const description = approved ? "Verificamos la acreditación con Mercado Pago. Escribinos con tu número de compra para coordinar la entrega." : reversed ? "El pago registra una devolución o un contracargo. Contactanos para revisar el detalle." : rejected ? "Mercado Pago no confirmó el cobro. Tu carrito sigue disponible para volver a intentarlo." : "Todavía no tenemos una acreditación confirmada. No hace falta volver a pagar: podés actualizar el estado o consultarnos."
  const Icon = loading ? LoaderCircle : approved ? CheckCircle2 : error || reversed || rejected ? CircleAlert : Clock3
  const whatsapp = "https://wa.me/543412714029?text=" + encodeURIComponent(receipt ? "Hola, quiero consultar mi compra " + receipt.id : "Hola, quiero consultar el estado de mi compra.")
  return <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
    <div className="w-full max-w-xl rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-9">
      <Link href="/" className="text-xs font-bold uppercase tracking-widest text-primary">Gonzalez Distribuidora</Link>
      <Icon className={`my-6 h-12 w-12 text-primary ${loading ? "animate-spin" : ""}`} />
      <div aria-live="polite"><h1 className="text-3xl font-extrabold tracking-tight">{title}</h1><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{loading ? "Consultamos el estado del pago antes de confirmar tu pedido." : error || description}</p></div>
      {receipt && <div className="mt-6 rounded-xl border border-border p-4"><p className="text-xs font-semibold text-muted-foreground">Número de compra</p><p className="mt-1 break-all text-sm font-bold">{receipt.id}</p><ul className="mt-4 space-y-2 text-sm">{receipt.items.map(item => <li key={item.name + item.color}>{item.quantity} × {item.name} · {item.color}</li>)}</ul><div className="mt-4 flex justify-between border-t border-border pt-3"><span>Total de la compra</span><strong>{formatPrice(receipt.total)}</strong></div><p className="mt-2 text-xs text-muted-foreground">Destino: {receipt.shippingLabel}</p></div>}
      <div className="mt-7 flex flex-col gap-3">
        {!loading && !approved && <button onClick={() => setAttempt(a => a + 1)} className="shop-button justify-center">Actualizar estado</button>}
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="shop-button justify-center"><MessageCircle size={17} />Consultar por WhatsApp</a>
        <Link href="/#productos" className="py-2 text-center text-sm font-semibold text-primary">Volver a la tienda</Link>
      </div>
    </div>
  </main>
}
