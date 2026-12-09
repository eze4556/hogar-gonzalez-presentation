import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto"
import { z } from "zod"
import { findProductByName } from "./products"
import { getShippingOption, isShippingId, mercadoPagoSurcharge, parsePrice } from "./pricing"
import { MAX_CART_QUANTITY } from "./cart-limits"

const customerSchema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre").max(100),
  phone: z.string().trim().min(7, "Ingresá tu teléfono").max(30).refine(s => s.replace(/\D/g, "").length >= 7, "Revisá tu teléfono"),
  address: z.string().trim().min(5, "Ingresá la dirección de entrega").max(250),
})
export const checkoutSchema = z.object({
  shipping: z.string().refine(isShippingId, "Elegí un destino válido"),
  customer: customerSchema,
  items: z.array(z.object({ name: z.string().max(120), color: z.string().max(30), quantity: z.number().int().min(1).max(MAX_CART_QUANTITY) })).min(1).max(30),
})
export type CheckoutInput = z.infer<typeof checkoutSchema>
export type PaymentSnapshot = { id: string; status: string; updatedAt: string; refunded: number }
export type Order = {
  id: string; createdAt: string; tokenHash: string; live: boolean
  customer: CheckoutInput["customer"]; shipping: string; shippingLabel: string
  items: { name: string; color: string; quantity: number; unitPrice: number }[]
  subtotal: number; surcharge: number; shippingCost: number; total: number
}
export type OrderStatus = "pending" | "approved" | "rejected" | "refunded" | "charged_back"

export function hashReceiptToken(token: string) { return createHash("sha256").update(token).digest("hex") }
export function validReceiptToken(order: Order, token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return false
  return timingSafeEqual(Buffer.from(order.tokenHash, "hex"), Buffer.from(hashReceiptToken(token), "hex"))
}
export function createOrder(input: unknown, live: boolean) {
  const data = checkoutSchema.parse(input)
  const shipping = getShippingOption(data.shipping)!
  if (shipping.cost === null) throw new Error("Primero confirmá el costo del envío por WhatsApp.")
  const items: Order["items"] = []
  for (const requested of data.items) {
    const product = findProductByName(requested.name)
    if (!product || !product.colors?.includes(requested.color)) throw new Error("Revisá los productos y colores de tu carrito.")
    const existing = items.find(i => i.name === requested.name && i.color === requested.color)
    if (existing) existing.quantity += requested.quantity
    else items.push({ ...requested, unitPrice: parsePrice(product.priceEfectivo) })
  }
  if (items.some(i => i.quantity > MAX_CART_QUANTITY)) throw new Error("Para más de 20 unidades de un producto, consultanos por WhatsApp.")
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const surcharge = mercadoPagoSurcharge(subtotal)
  const token = randomBytes(32).toString("hex")
  const order: Order = { id: `HG-${randomUUID()}`, createdAt: new Date().toISOString(), tokenHash: hashReceiptToken(token), live, customer: data.customer, shipping: shipping.id, shippingLabel: shipping.label, items, subtotal, surcharge, shippingCost: shipping.cost, total: subtotal + surcharge + shipping.cost }
  return { order, token }
}

export type ProviderPayment = { id?: number; external_reference?: string; transaction_amount?: number; currency_id?: string; live_mode?: boolean; status?: string; date_last_updated?: string; transaction_amount_refunded?: number }
export function paymentForOrder(order: Order, payment: ProviderPayment): PaymentSnapshot {
  if (payment.external_reference !== order.id || payment.currency_id !== "ARS" || payment.live_mode !== order.live || payment.transaction_amount !== order.total) throw new Error("El pago no coincide con la orden.")
  if (!payment.id || !Number.isSafeInteger(payment.id) || !payment.status || !payment.date_last_updated || !Number.isFinite(Date.parse(payment.date_last_updated))) throw new Error("Respuesta de pago incompleta.")
  return { id: String(payment.id), status: payment.status, updatedAt: payment.date_last_updated, refunded: payment.transaction_amount_refunded ?? 0 }
}
export function summarizePayments(payments: PaymentSnapshot[]): OrderStatus {
  if (payments.some(p => p.status === "approved" && p.refunded === 0)) return "approved"
  if (payments.some(p => p.status === "charged_back")) return "charged_back"
  if (payments.some(p => p.status === "refunded" || p.refunded > 0)) return "refunded"
  if (payments.some(p => ["pending", "in_process", "authorized", "in_mediation"].includes(p.status))) return "pending"
  if (payments.length && payments.every(p => ["rejected", "cancelled"].includes(p.status))) return "rejected"
  return "pending"
}
