import { NextResponse } from "next/server"
import { getOrder, getPayments } from "@/lib/order-store"
import { summarizePayments, validReceiptToken } from "@/lib/order-domain"
import { verifyPayment } from "@/lib/payment-verification"

export const runtime = "nodejs"
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? ""
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" }
  try {
    const order = await getOrder(id)
    if (!order || !validReceiptToken(order, token)) return NextResponse.json({ error: "No encontramos esa compra. Usá el enlace de confirmación o consultanos por WhatsApp." }, { status: 404, headers })
    const paymentId = new URL(request.url).searchParams.get("payment_id")
    let verificationDelayed = false
    if (paymentId) {
      try { await verifyPayment(paymentId, order.id) }
      catch { verificationDelayed = true }
    }
    const status = summarizePayments(await getPayments(order.id))
    return NextResponse.json({ id: order.id, status, items: order.items, total: order.total, shippingLabel: order.shippingLabel, createdAt: order.createdAt, verificationDelayed }, { headers })
  } catch { return NextResponse.json({ error: "No pudimos consultar el estado. Intentá nuevamente en unos minutos o escribinos por WhatsApp." }, { status: 503, headers }) }
}
