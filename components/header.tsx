"use client"
import Image from "next/image"
import { Search, ShoppingCart, MessageCircle, ArrowRight, X, LayoutGrid } from "lucide-react"
import { useCart } from "./cart-context"

export const shopCategories = [
  { id: "todos", label: "Todos los productos" }, { id: "juegos", label: "Juegos completos" },
  { id: "mesas", label: "Mesas" }, { id: "sillas", label: "Sillas" },
  { id: "percheros", label: "Percheros" }, { id: "carretas", label: "Carretas" },
]
type HeaderProps = { search: string; onSearch: (value: string) => void; category: string; onCategory: (value: string) => void }
export function Header({ search, onSearch, category, onCategory }: HeaderProps) {
  const { totalItems, setIsCartOpen } = useCart()
  return <header className="store-header">
    <div className="store-container store-header-main">
      <a href="/" className="store-brand" aria-label="Gonzalez Distribuidora, inicio">
        <Image src="/logo-gonzalez.png" alt="" width={84} height={58} priority className="object-contain" />
        <span><strong>GONZALEZ</strong><small>DISTRIBUIDORA</small></span>
      </a>
      <form className="store-search" onSubmit={e => { e.preventDefault(); document.getElementById("productos")?.scrollIntoView({behavior:"smooth"}) }} role="search">
        <input value={search} onChange={e => onSearch(e.target.value)} placeholder="Buscá mesas, sillas, percheros..." aria-label="Buscar productos" />
        {search && <button type="button" aria-label="Limpiar búsqueda" onClick={() => onSearch("")}><X size={16} /></button>}
        <button type="submit" aria-label="Buscar en el catálogo" className="store-search-submit"><Search size={21} /></button>
      </form>
      <div className="store-header-actions">
        <a href="https://wa.me/543412714029" target="_blank" rel="noopener noreferrer" className="store-advice"><MessageCircle size={22} /><span>¿Te ayudamos?<strong>Hablá con nosotros</strong></span></a>
        <button onClick={() => setIsCartOpen(true)} className="store-cart" aria-label={`Ver carrito (${totalItems} productos)`}><ShoppingCart size={25} /><span>Mi carrito<strong>{totalItems} {totalItems === 1 ? "producto" : "productos"}</strong></span><span className="store-cart-count">{totalItems}</span></button>
      </div>
    </div>
    <nav className="store-navigation" aria-label="Categorías de productos"><div className="store-container store-nav-inner">{shopCategories.map((c,i) => <button key={c.id} onClick={() => onCategory(c.id)} aria-pressed={category === c.id} className={category === c.id ? "is-active" : ""}>{i === 0 && <LayoutGrid size={17} />}{c.label}</button>)}<a href="#envios" className="store-nav-shipping">Envíos y entregas <ArrowRight size={15} /></a></div></nav>
  </header>
}
