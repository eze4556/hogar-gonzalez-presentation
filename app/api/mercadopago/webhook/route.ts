import { NextResponse } from "next/server"
import { WebhookSignatureValidator } from "mercadopago"
import { verifyPayment } from "@/lib/payment-verification"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret || !process.env.MP_ACCESS_TOKEN) return NextResponse.json({ error: "Notificaciones no configuradas" }, { status: 503 })
  const url = new URL(request.url)
  const id = url.searchParams.get("data.id")
  if (!id || !/^\d{1,24}$/.test(id) || !request.headers.get("x-request-id")) return NextResponse.json({ error: "Notificación inválida" }, { status: 400 })
  try {
    WebhookSignatureValidator.validate({ xSignature: request.headers.get("x-signature"), xRequestId: request.headers.get("x-request-id"), dataId: id, secret, toleranceSeconds: 600 })
  } catch { return NextResponse.json({ error: "Firma inválida" }, { status: 401 }) }
  let body: { type?: string; data?: { id?: string | number } }
  try { body = await request.json() } catch { return NextResponse.json({ error: "Notificación inválida" }, { status: 400 }) }
  if (body.type !== "payment") return NextResponse.json({ received: true })
  if (String(body.data?.id) !== id) return NextResponse.json({ error: "Identificador inconsistente" }, { status: 400 })
  try {
    await verifyPayment(id)
    return NextResponse.json({ received: true })
  } catch {
    // A non-2xx response asks the provider to retry; never acknowledge a failed write.
    return NextResponse.json({ error: "No se pudo verificar el pago" }, { status: 503 })
  }
}
