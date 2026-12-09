import { NextResponse } from "next/server"
import { MercadoPagoConfig, Preference } from "mercadopago"
import { ZodError } from "zod"
import { createOrder } from "@/lib/order-domain"
import { assertOrderStorage, saveOrder } from "@/lib/order-store"

export const runtime = "nodejs"

export async function GET() {
  const storage = process.env.NODE_ENV !== "production" || Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
  const secureDomain = process.env.MP_USE_SANDBOX !== "false" || process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")
  const available = Boolean(process.env.MP_ACCESS_TOKEN && process.env.MP_WEBHOOK_SECRET && storage && secureDomain)
  return NextResponse.json({ available }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const accessToken = process.env.MP_ACCESS_TOKEN
  if (!accessToken || !process.env.MP_WEBHOOK_SECRET) return NextResponse.json({ error: "El pago online todavía no está habilitado. Podés enviar tu carrito por WhatsApp." }, { status: 503 })
  let raw: unknown
  try { raw = await request.json() } catch { return NextResponse.json({ error: "Pedido inválido" }, { status: 400 }) }
  let draft: ReturnType<typeof createOrder>
  try { draft = createOrder(raw, process.env.MP_USE_SANDBOX === "false") }
  catch (error) { return NextResponse.json({ error: error instanceof ZodError ? error.issues[0]?.message : error instanceof Error ? error.message : "Revisá tu carrito" }, { status: 400 }) }
  const { order, token } = draft
  try {
    assertOrderStorage()
    const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL || request.url).origin
    const secure = appUrl.startsWith("https://")
    if (order.live && !secure) return NextResponse.json({ error: "El pago online necesita el dominio seguro de la tienda." }, { status: 503 })
    // Persist the authoritative prices and delivery information before creating a payment.
    await saveOrder(order)
    const receiptQuery = new URLSearchParams({ order: order.id, token }).toString()
    const client = new Preference(new MercadoPagoConfig({ accessToken, options: { timeout: 10000 } }))
    const result = await client.create({
      body: {
        items: [
          ...order.items.map(item => ({ id: item.name + "-" + item.color, title: item.name + " (" + item.color + ")", quantity: item.quantity, unit_price: item.unitPrice, currency_id: "ARS" })),
          { id: "recargo-mercadopago", title: "Recargo Mercado Pago 5%", quantity: 1, unit_price: order.surcharge, currency_id: "ARS" },
          ...(order.shippingCost > 0 ? [{ id: "envio", title: "Envío " + order.shippingLabel, quantity: 1, unit_price: order.shippingCost, currency_id: "ARS" }] : []),
        ],
        ...(secure ? {
          back_urls: { success: appUrl + "/pago/exito?" + receiptQuery, failure: appUrl + "/pago/error?" + receiptQuery, pending: appUrl + "/pago/pendiente?" + receiptQuery },
          auto_return: "approved" as const,
          notification_url: appUrl + "/api/mercadopago/webhook",
        } : {}),
        external_reference: order.id,
        statement_descriptor: "GONZALEZ",
        metadata: { order_id: order.id, shipping: order.shipping },
      },
      requestOptions: { idempotencyKey: order.id },
    })
    const checkoutUrl = order.live ? result.init_point : result.sandbox_init_point || result.init_point
    if (!checkoutUrl) throw new Error("Sin enlace de pago")
    return NextResponse.json({ checkoutUrl, orderId: order.id, token }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "No pudimos iniciar el pago. Tu carrito sigue guardado; podés intentar nuevamente o escribirnos por WhatsApp." }, { status: 502 })
  }
}
