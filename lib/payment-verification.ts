import { MercadoPagoConfig, Payment } from "mercadopago"
import { getOrder, savePayment } from "./order-store"
import { paymentForOrder } from "./order-domain"

export async function verifyPayment(paymentId: string, expectedOrderId?: string) {
  if (!/^\d{1,24}$/.test(paymentId)) throw new Error("Identificador de pago inválido")
  if (!process.env.MP_ACCESS_TOKEN) throw new Error("Mercado Pago no está configurado")
  const client = new Payment(new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN, options: { timeout: 8000, maxRetries: 0 } }))
  const payment = await client.get({ id: paymentId })
  const reference = payment.external_reference
  if (!reference || (expectedOrderId && expectedOrderId !== reference)) return null
  const order = await getOrder(reference)
  if (!order) return null
  const snapshot = paymentForOrder(order, payment)
  await savePayment(order.id, snapshot)
  return { order, snapshot }
}
