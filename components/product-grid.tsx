"use client"
import { useState } from "react"
import { ArrowRight, MessageCircle, SlidersHorizontal, X } from "lucide-react"
import { ProductCard } from "./product-card"
import { ProductDetailModal } from "./product-detail-modal"
import { shopCategories } from "./header"
import { products, type Product } from "@/lib/products"
import { parsePrice } from "@/lib/pricing"
export { products }
const normalize = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()

export function ProductGrid({ category, onCategory, search, onSearch }: { category:string; onCategory:(value:string)=>void; search:string; onSearch:(value:string)=>void }) {
  const [selectedProduct,setSelectedProduct] = useState<Product|null>(null)
  const [sort,setSort] = useState("recommended")
  const filtered = products.filter(p => (category === "todos" || p.category === category) && normalize(p.name+" "+p.benefits.join(" ")).includes(normalize(search))).sort((a,b) => sort === "low" ? parsePrice(a.priceEfectivo)-parsePrice(b.priceEfectivo) : sort === "high" ? parsePrice(b.priceEfectivo)-parsePrice(a.priceEfectivo) : Number(b.category === "juegos")-Number(a.category === "juegos"))
  return <>
    <section id="productos" className="store-catalog">
      <div className="store-container">
        <div className="store-section-heading"><div><p className="store-label">EL CATÁLOGO DE GONZALEZ</p><h2>Encontrá lo que necesitás.</h2></div><span className="store-section-note">Precios claros. Compra simple.</span></div>
        <div className="store-catalog-layout">
          <aside className="store-catalog-sidebar">
            <h3>Categorías</h3>
            <div className="store-category-list">{shopCategories.map(c => <button key={c.id} aria-pressed={category === c.id} className={category === c.id ? "is-active" : ""} onClick={()=>onCategory(c.id)}><span>{c.label}</span><span>{c.id==="todos" ? products.length : products.filter(p=>p.category===c.id).length}</span></button>)}</div>
            <div className="store-help"><MessageCircle size={27} /><h4>¿No sabés cuál elegir?</h4><p>Te ayudamos a encontrar lo que necesitás para tu espacio.</p><a href="https://wa.me/543412714029?text=Hola%2C%20necesito%20ayuda%20para%20elegir%20un%20producto" target="_blank" rel="noopener noreferrer">Hablemos <ArrowRight size={15} /></a></div>
          </aside>
          <div className="min-w-0">
            <div className="store-catalog-toolbar"><p role="status"><strong>{filtered.length}</strong> {filtered.length === 1 ? "producto" : "productos"}{category !== "todos" && <span> en {shopCategories.find(c=>c.id===category)?.label}</span>}</p><label><SlidersHorizontal size={15} /><span className="sr-only">Ordenar productos</span><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Ordenar productos"><option value="recommended">Recomendados</option><option value="low">Menor precio</option><option value="high">Mayor precio</option></select></label></div>
            {search && <div className="store-search-result">Resultados para “{search}”<button onClick={()=>onSearch("")} aria-label="Quitar búsqueda"><X size={15}/></button></div>}
            <div className="store-mobile-filters">{shopCategories.map(c=><button key={c.id} aria-pressed={category===c.id} className={category===c.id?"is-active":""} onClick={()=>onCategory(c.id)}>{c.label}</button>)}</div>
            {filtered.length ? <div className="store-products">{filtered.map(p=><ProductCard key={p.name} product={p} onOpenDetail={()=>setSelectedProduct(p)}/>)}</div> : <div className="store-empty"><h3>No encontramos ese producto.</h3><p>Probá con otro nombre o mirá todas las categorías.</p><button className="store-button" onClick={()=>{onSearch("");onCategory("todos")}}>Ver todos los productos <ArrowRight size={16}/></button></div>}
            <p className="store-price-note">Precios en pesos argentinos. Efectivo o transferencia. Mercado Pago con 5% de recargo.</p>
          </div>
        </div>
      </div>
    </section>
    {selectedProduct && <ProductDetailModal product={selectedProduct} onClose={()=>setSelectedProduct(null)}/>}
  </>
}
