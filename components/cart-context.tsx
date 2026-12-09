"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import { commerceEvent } from "@/lib/commerce-events"
import { findProductByName } from "@/lib/products"
import { MAX_CART_QUANTITY } from "@/lib/cart-limits"

export interface CartItem {
  name: string
  color: string
  priceEfectivo: string
  priceTarjeta: string
  quantity: number
}

export const CART_STORAGE_KEY = "hogar-gonzalez-cart"

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false
  const item = value as CartItem
  return (
    typeof item.name === "string" &&
    typeof item.color === "string" &&
    typeof item.priceEfectivo === "string" &&
    typeof item.priceTarjeta === "string" &&
    typeof item.quantity === "number" &&
    Number.isFinite(item.quantity) &&
    item.quantity > 0
  )
}

function readStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isCartItem).flatMap(item => {
      const product = findProductByName(item.name)
      return product && product.colors?.includes(item.color) ? [{ ...item, priceEfectivo: product.priceEfectivo, priceTarjeta: product.priceTarjeta, quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(item.quantity))) }] : []
    })
  } catch {
    return []
  }
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "quantity">) => void
  removeItem: (name: string, color: string) => void
  updateQuantity: (name: string, color: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [hasHydrated, setHasHydrated] = useState(false)

  useEffect(() => {
    setItems(readStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)))
    setHasHydrated(true)
  }, [])

  useEffect(() => {
    if (!hasHydrated) return
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items, hasHydrated])

  useEffect(() => {
    const syncCart = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return
      setItems(readStoredCart(event.newValue))
    }

    window.addEventListener("storage", syncCart)
    return () => window.removeEventListener("storage", syncCart)
  }, [])

  const addItem = useCallback((newItem: Omit<CartItem, "quantity">) => {
    commerceEvent("add_to_cart", { product: newItem.name, color: newItem.color })
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.name === newItem.name && i.color === newItem.color
      )
      if (existing) {
        return prev.map((i) =>
          i.name === newItem.name && i.color === newItem.color
            ? { ...i, quantity: Math.min(MAX_CART_QUANTITY, i.quantity + 1) }
            : i
        )
      }
      return [...prev, { ...newItem, quantity: 1 }]
    })
    setIsCartOpen(true)
  }, [])

  const removeItem = useCallback((name: string, color: string) => {
    setItems((prev) => prev.filter((i) => !(i.name === name && i.color === color)))
  }, [])

  const updateQuantity = useCallback(
    (name: string, color: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(name, color)
        return
      }
      setItems((prev) =>
        prev.map((i) =>
          i.name === name && i.color === color ? { ...i, quantity: Math.min(MAX_CART_QUANTITY, Math.floor(quantity)) } : i
        )
      )
    },
    [removeItem]
  )

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
