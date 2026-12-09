"use client"
import { useState } from "react"
import { TrustBar } from "@/components/trust-bar"
import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { ProductGrid } from "@/components/product-grid"
import { StoreInfo } from "@/components/store-info"
import { FaqSection } from "@/components/faq-section"
import { Footer } from "@/components/footer"
import { WhatsAppFloat } from "@/components/whatsapp-float"
import { CartProvider } from "@/components/cart-context"
import { CartDrawer } from "@/components/cart-drawer"
import { MarketplaceSection } from "@/components/marketplace-section"

export default function Home() {
  const [search,setSearch]=useState("")
  const [category,setCategory]=useState("todos")
  function chooseCategory(value:string) {
    setCategory(value)
    document.getElementById("productos")?.scrollIntoView({behavior:"smooth",block:"start"})
  }
  return <CartProvider><a href="#productos" className="store-skip">Ir al catálogo</a><TrustBar/><Header search={search} onSearch={setSearch} category={category} onCategory={chooseCategory}/><main><Hero/><ProductGrid search={search} onSearch={setSearch} category={category} onCategory={chooseCategory}/><MarketplaceSection/><StoreInfo/><FaqSection/></main><Footer/><WhatsAppFloat/><CartDrawer/></CartProvider>
}
