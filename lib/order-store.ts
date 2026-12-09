import { mkdir, readFile, rename, writeFile, readdir } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import type { Order, PaymentSnapshot } from "./order-domain"

const localRoot = () => path.resolve(process.env.ORDER_STORAGE_DIR || ".data/orders")
const redisEnabled = () => Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
export function assertOrderStorage() {
  if (process.env.NODE_ENV === "production" && !redisEnabled()) throw new Error("Falta configurar el almacenamiento persistente de pedidos.")
}
function validId(id: string) { return /^HG-[a-f0-9-]{36}$/.test(id) }
async function redis(command: (string | number)[]) {
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL!, { method: "POST", headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(command), cache: "no-store", signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error("No se pudo acceder al registro de pedidos.")
  const data = await response.json() as { result: unknown; error?: string }
  if (data.error) throw new Error("Error del registro de pedidos.")
  return data.result
}
export async function saveOrder(order: Order) {
  assertOrderStorage()
  if (!validId(order.id)) throw new Error("Identificador inválido")
  if (redisEnabled()) {
    if (await redis(["SET", `hg:order:${order.id}`, JSON.stringify(order), "NX"]) !== "OK") throw new Error("La orden ya existe.")
  } else {
    const dir = path.join(localRoot(), order.id)
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, "order.json"), JSON.stringify(order), { flag: "wx" })
  }
}
export async function getOrder(id: string): Promise<Order | null> {
  assertOrderStorage()
  if (!validId(id)) return null
  if (redisEnabled()) { const raw = await redis(["GET", `hg:order:${id}`]); return typeof raw === "string" ? JSON.parse(raw) : null }
  try { return JSON.parse(await readFile(path.join(localRoot(), id, "order.json"), "utf8")) }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error }
}
export async function getPayments(id: string): Promise<PaymentSnapshot[]> {
  assertOrderStorage()
  if (!validId(id)) return []
  if (redisEnabled()) return (await redis(["HVALS", `hg:payments:${id}`]) as string[]).map(raw => JSON.parse(raw))
  const dir = path.join(localRoot(), id)
  try { const files = await readdir(dir); return await Promise.all(files.filter(f => /^payment-\d+\.json$/.test(f)).map(async f => JSON.parse(await readFile(path.join(dir, f), "utf8")))) }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error }
}
// Redis compares provider timestamps atomically. Retried and older notifications are harmless.
const updateScript = `local old = redis.call('HGET', KEYS[1], ARGV[1]); if old then local p = cjson.decode(old); if p.version >= tonumber(ARGV[2]) then return 0 end end; redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]); return 1`
const localLocks = new Map<string, Promise<void>>()
export async function savePayment(id: string, payment: PaymentSnapshot) {
  assertOrderStorage()
  if (!validId(id) || !/^\d+$/.test(payment.id)) throw new Error("Identificador inválido")
  const snapshot = { ...payment, version: Date.parse(payment.updatedAt) }
  if (redisEnabled()) { await redis(["EVAL", updateScript, 1, `hg:payments:${id}`, payment.id, snapshot.version, JSON.stringify(snapshot)]); return }
  const key = `${id}:${payment.id}`
  const task = (localLocks.get(key) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const file = path.join(localRoot(), id, `payment-${payment.id}.json`)
    try { const old = JSON.parse(await readFile(file, "utf8")) as PaymentSnapshot; if (Date.parse(old.updatedAt) >= snapshot.version) return }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error }
    const temp = `${file}.${randomUUID()}.tmp`
    await writeFile(temp, JSON.stringify(snapshot))
    await rename(temp, file)
  })
  localLocks.set(key, task)
  try { await task } finally { if (localLocks.get(key) === task) localLocks.delete(key) }
}
