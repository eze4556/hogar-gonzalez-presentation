export const MP_SURCHARGE_RATE = 0.05

export const SHIPPING_OPTIONS = [
  { id: "rosario", label: "Rosario", cost: 0, hint: "Gratis" },
  { id: "baigorria", label: "Baigorria", cost: 3000, hint: "$3.000" },
  { id: "galvez", label: "Gálvez", cost: 3000, hint: "$3.000" },
  { id: "otro", label: "Resto del país", cost: null, hint: "Via Cargo · consultar" },
] as const

export type ShippingId = (typeof SHIPPING_OPTIONS)[number]["id"]

export function parsePrice(price: string): number {
  const amount = Number.parseInt(price.replace(/[$.]/g, "").replace(/,/g, ""), 10)
  return Number.isFinite(amount) ? amount : 0
}

export function formatPrice(num: number): string {
  return "$" + num.toLocaleString("es-AR")
}

export function mercadoPagoSurcharge(amount: number): number {
  return Math.round(amount * MP_SURCHARGE_RATE)
}

export function mercadoPagoTotal(amount: number): number {
  return amount + mercadoPagoSurcharge(amount)
}

export function getShippingOption(id: string) {
  return SHIPPING_OPTIONS.find((option) => option.id === id)
}

export function isShippingId(value: string): value is ShippingId {
  return SHIPPING_OPTIONS.some((option) => option.id === value)
}
