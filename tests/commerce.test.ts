import test, { before, after } from "node:test"
import assert from "node:assert/strict"
import { createHmac, randomUUID } from "node:crypto"
import path from "node:path"
import { createOrder, paymentForOrder, summarizePayments, validReceiptToken } from "../lib/order-domain"
import { saveOrder, getOrder, getPayments, savePayment, assertOrderStorage } from "../lib/order-store"
import { products, getComboSavings, getProductPhoto } from "../lib/products"
import { POST as checkout, GET as availability } from "../app/api/checkout/route"
import { POST as webhook } from "../app/api/mercadopago/webhook/route"
import { GET as receipt } from "../app/api/orders/[id]/route"

const originalEnv = { ...process.env }
const originalFetch = global.fetch
const customer = { name: "Cliente de prueba", phone: "3410000000", address: "Dirección de prueba 123" }
const input = { customer, shipping: "rosario", items: [{ name: "Juego Plegable Mesa + 2 Sillas", color: "Negro", quantity: 1 }] }
const json = (body: unknown) => new Request("https://tienda.example/api/checkout", { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } })
before(() => {
  Object.assign(process.env, { NODE_ENV: "test", MP_ACCESS_TOKEN: "TEST-not-a-real-token", MP_WEBHOOK_SECRET: "test-secret", MP_USE_SANDBOX: "true", NEXT_PUBLIC_APP_URL: "https://tienda.example", ORDER_STORAGE_DIR: path.resolve(".test-output", randomUUID()) })
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
  global.fetch = async () => { throw new Error("Unexpected external network call in test") }
})
after(() => { global.fetch = originalFetch; for (const key of Object.keys(process.env)) if (!(key in originalEnv)) delete process.env[key]; Object.assign(process.env, originalEnv) })

test("combo savings derive from current unit prices", () => {
  const combo = products.find(p => p.category === "juegos")!
  assert.deepEqual(getComboSavings(combo), { separate: 163000, saving: 13000 })
  assert.equal(getProductPhoto(combo, "Negro").src, "/NUEVAS%20FOTOS/JUEGOPLEGABLENEGRO.png")
  assert.notEqual(getProductPhoto(combo, "Blanco").src, getProductPhoto(combo, "Negro").src)
  const chair = products.find(p => p.category === "sillas")!
  assert.ok(chair.specs.includes("Medidas abierta y plegada: consultar"))
  assert.ok(!chair.specs.some(s => s.includes("15 cm")))
})
test("server prices ignore tampered cart amounts and include shipping", () => {
  const { order, token } = createOrder({ ...input, shipping: "baigorria", items: [{ ...input.items[0], unitPrice: 1 }] }, false)
  assert.equal(order.total, 160500)
  assert.equal(order.subtotal, 150000)
  assert.equal(order.surcharge, 7500)
  assert.equal(order.shippingCost, 3000)
  assert.ok(validReceiptToken(order, token))
  assert.equal(validReceiptToken(order, "0".repeat(64)), false)
  assert.notEqual(order.tokenHash, token)
})
test("rejects invalid quantities, colors, missing delivery information and unknown shipping", () => {
  for (const quantity of [0, -1, 1.5, 21, NaN, Infinity]) assert.throws(() => createOrder({ ...input, items: [{ ...input.items[0], quantity }] }, false))
  assert.throws(() => createOrder({ ...input, items: [{ ...input.items[0], color: "Rojo" }] }, false))
  assert.throws(() => createOrder({ ...input, items: [{ ...input.items[0], name: "No existe" }] }, false))
  assert.throws(() => createOrder({ ...input, customer: {} }, false))
  assert.throws(() => createOrder({ ...input, shipping: "otro" }, false), /WhatsApp/)
  assert.throws(() => createOrder({ ...input, items: [{ ...input.items[0], quantity: 12 }, { ...input.items[0], quantity: 12 }] }, false))
})
test("a payment must match order reference, currency, amount and environment", () => {
  const { order } = createOrder(input, false)
  const payment = { id: 123, external_reference: order.id, currency_id: "ARS", transaction_amount: 157500, live_mode: false, status: "approved", date_last_updated: "2026-10-25T12:00:00Z" }
  assert.equal(paymentForOrder(order, payment).status, "approved")
  for (const override of [{ transaction_amount: 1 }, { currency_id: "USD" }, { live_mode: true }, { external_reference: "another-order" }, { date_last_updated: "invalid" }]) assert.throws(() => paymentForOrder(order, { ...payment, ...override }))
})
test("persisted snapshots handle duplicates, concurrent delivery and out-of-order notifications", async () => {
  const { order } = createOrder(input, false)
  await saveOrder(order)
  assert.deepEqual(await getOrder(order.id), order)
  const approved = { id: "123", status: "approved", updatedAt: "2026-10-25T12:02:00Z", refunded: 0 }
  await Promise.all([savePayment(order.id, approved), savePayment(order.id, { ...approved, status: "pending", updatedAt: "2026-10-25T12:00:00Z" }), savePayment(order.id, approved)])
  assert.equal((await getPayments(order.id)).length, 1)
  assert.equal(summarizePayments(await getPayments(order.id)), "approved")
  await savePayment(order.id, { ...approved, status: "refunded", refunded: order.total, updatedAt: "2026-10-25T12:04:00Z" })
  assert.equal(summarizePayments(await getPayments(order.id)), "refunded")
})
test("a failed payment attempt cannot override a successful attempt", () => {
  assert.equal(summarizePayments([{ id: "1", status: "approved", updatedAt: "", refunded: 0 }, { id: "2", status: "rejected", updatedAt: "", refunded: 0 }]), "approved")
  assert.equal(summarizePayments([]), "pending")
})
test("production refuses ephemeral storage", () => {
  Object.assign(process.env, { NODE_ENV: "production" })
  assert.throws(assertOrderStorage, /persistente/)
  Object.assign(process.env, { NODE_ENV: "test" })
})
test("checkout stores an order and sends matching authoritative amounts to the provider", async () => {
  let created: Record<string, unknown> = {}
  global.fetch = async (url, options) => {
    assert.ok(String(url).startsWith("https://api.mercadopago.com/checkout/preferences"))
    created = JSON.parse(String(options?.body))
    return Response.json({ id: "preference-test", sandbox_init_point: "https://sandbox.mercadopago.com.ar/test" })
  }
  const response = await checkout(json(input))
  assert.equal(response.status, 200)
  const data = await response.json()
  const order = await getOrder(data.orderId)
  assert.ok(order && validReceiptToken(order, data.token))
  assert.equal(created.external_reference, order.id)
  assert.equal(created.notification_url, "https://tienda.example/api/mercadopago/webhook")
  const items = created.items as { unit_price: number; quantity: number }[]
  assert.equal(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0), order.total)
  assert.ok((created.back_urls as {success:string}).success.includes(encodeURIComponent(data.token)))
})
test("webhook rejects forged, expired and inconsistent notifications, verifies genuine payment and protects receipt", async () => {
  const { order, token } = createOrder(input, false)
  await saveOrder(order)
  let calls = 0
  global.fetch = async url => {
    calls++
    assert.equal(String(url), "https://api.mercadopago.com/v1/payments/123")
    return Response.json({ id: 123, external_reference: order.id, transaction_amount: order.total, currency_id: "ARS", live_mode: false, status: "approved", date_last_updated: new Date().toISOString() })
  }
  const request = (ts: string, signature?: string, bodyId = "123") => {
    const hash = signature ?? createHmac("sha256", "test-secret").update(`id:123;request-id:request-test;ts:${ts};`).digest("hex")
    return new Request("https://tienda.example/api/mercadopago/webhook?data.id=123", { method: "POST", headers: { "x-request-id": "request-test", "x-signature": `ts=${ts},v1=${hash}` }, body: JSON.stringify({type:"payment",data:{id:bodyId}}) })
  }
  const ts = String(Math.floor(Date.now()/1000))
  assert.equal((await webhook(request(ts, "invalid"))).status, 401)
  assert.equal((await webhook(request("1"))).status, 401)
  assert.equal((await webhook(request(ts, undefined, "456"))).status, 400)
  assert.equal(calls, 0)
  assert.equal((await webhook(request(ts))).status, 200)
  assert.equal(summarizePayments(await getPayments(order.id)), "approved")
  const context = {params:Promise.resolve({id:order.id})}
  assert.equal((await receipt(new Request("https://tienda.example/api/orders/" + order.id),context)).status,404)
  const result = await receipt(new Request("https://tienda.example/api/orders/" + order.id, {headers:{Authorization:"Bearer " + token}}),context)
  const publicData = await result.json()
  assert.equal(publicData.status,"approved")
  assert.equal(publicData.customer,undefined)
  assert.equal(publicData.tokenHash,undefined)
  assert.equal(result.headers.get("Cache-Control"),"private, no-store")
})
test("provider failure is retriable and cannot falsely confirm a payment", async () => {
  const { order } = createOrder(input, false)
  await saveOrder(order)
  global.fetch = async () => { throw new Error("Simulated offline provider") }
  const ts = String(Math.floor(Date.now()/1000))
  const hash = createHmac("sha256", "test-secret").update(`id:123;request-id:req;ts:${ts};`).digest("hex")
  const response = await webhook(new Request("https://tienda.example/api/mercadopago/webhook?data.id=123", {method:"POST",headers:{"x-request-id":"req","x-signature":`ts=${ts},v1=${hash}`},body:JSON.stringify({type:"payment",data:{id:"123"}})}))
  assert.equal(response.status,503)
  assert.equal(summarizePayments(await getPayments(order.id)),"pending")
})
test("missing webhook configuration disables online checkout without contacting provider", async () => {
  delete process.env.MP_WEBHOOK_SECRET
  assert.equal((await (await availability()).json()).available,false)
  assert.equal((await checkout(json(input))).status,503)
  process.env.MP_WEBHOOK_SECRET = "test-secret"
})

test("receipt ignores an approved URL parameter when the server has no confirmed payment", async () => {
  const { order, token } = createOrder(input, false)
  await saveOrder(order)
  const context = { params: Promise.resolve({ id: order.id }) }
  const response = await receipt(new Request("https://tienda.example/api/orders/" + order.id + "?status=approved", { headers: { Authorization: "Bearer " + token } }), context)
  assert.equal((await response.json()).status, "pending")
  const wrongToken = await receipt(new Request("https://tienda.example/api/orders/" + order.id, { headers: { Authorization: "Bearer " + "f".repeat(64) } }), context)
  assert.equal(wrongToken.status, 404)
})

test("production Redis adapter persists orders and writes timestamp-guarded payment snapshots", async () => {
  const values = new Map<string,string>()
  const hashes = new Map<string,Map<string,string>>()
  Object.assign(process.env, { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "https://redis.example", UPSTASH_REDIS_REST_TOKEN: "not-real" })
  global.fetch = async (url, options) => {
    assert.equal(String(url), "https://redis.example")
    assert.equal((options?.headers as Record<string,string>).Authorization, "Bearer not-real")
    const c = JSON.parse(String(options?.body)) as (string | number)[]
    if (c[0] === "SET") { values.set(String(c[1]),String(c[2])); return Response.json({result:"OK"}) }
    if (c[0] === "GET") return Response.json({result:values.get(String(c[1])) ?? null})
    if (c[0] === "HVALS") return Response.json({result:[...(hashes.get(String(c[1]))?.values() ?? [])]})
    if (c[0] === "EVAL") {
      assert.match(String(c[1]), /p.version >= tonumber/)
      const key = String(c[3]); const id = String(c[4]); const version = Number(c[5])
      const payments = hashes.get(key) ?? new Map<string,string>(); hashes.set(key,payments)
      const old = payments.get(id)
      if (old && JSON.parse(old).version >= version) return Response.json({result:0})
      payments.set(id,String(c[6])); return Response.json({result:1})
    }
    throw new Error("Unexpected Redis command")
  }
  try {
    assert.doesNotThrow(assertOrderStorage)
    const { order } = createOrder(input, false)
    await saveOrder(order)
    assert.deepEqual(await getOrder(order.id), order)
    const payment = { id:"8", status:"approved", updatedAt:"2026-10-25T12:02:00Z", refunded:0 }
    await savePayment(order.id,payment)
    await savePayment(order.id,{...payment,status:"pending",updatedAt:"2026-10-25T12:00:00Z"})
    assert.equal(summarizePayments(await getPayments(order.id)),"approved")
  } finally {
    Object.assign(process.env,{NODE_ENV:"test"})
    delete process.env.UPSTASH_REDIS_REST_URL
    delete process.env.UPSTASH_REDIS_REST_TOKEN
  }
})

test("live checkout availability requires a configured HTTPS domain", async () => {
  Object.assign(process.env, { MP_USE_SANDBOX: "false", NEXT_PUBLIC_APP_URL: "http://localhost:3000" })
  try { assert.equal((await (await availability()).json()).available, false) }
  finally { Object.assign(process.env, { MP_USE_SANDBOX: "true", NEXT_PUBLIC_APP_URL: "https://tienda.example" }) }
})
