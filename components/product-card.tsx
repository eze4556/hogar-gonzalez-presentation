"use client"
import { useState } from "react"
import { Check, ShoppingCart, ArrowRight } from "lucide-react"
import { ProductPhoto } from "./product-photo"
import { useCart } from "./cart-context"
import { formatPrice, mercadoPagoTotal, parsePrice } from "@/lib/pricing"
import { getComboSavings, getProductPhoto, type Product } from "@/lib/products"
export type { Product }
export function ProductCard({ product,onOpenDetail }: { product:Product;onOpenDetail:()=>void }) {
  const {addItem} = useCart()
  const [color,setColor] = useState(product.colors?.[0]??"")
  const [added,setAdded] = useState(false)
  const combo=getComboSavings(product)
  return <article className="store-product">
    <button className="store-product-photo" onClick={onOpenDetail} aria-label={`Ver detalles de ${product.name}`}><ProductPhoto photo={getProductPhoto(product,color)} sizes="(max-width:600px) 100vw, (max-width:1024px) 50vw, 28vw"/></button>
    <div className="store-product-info">
      <div className="store-product-status">{combo ? <span className="store-product-saving">Ahorrás {formatPrice(combo.saving)}</span> : <span><i/> Entrega inmediata</span>}</div>
      <button className="store-product-title" onClick={onOpenDetail}><h3>{product.name}</h3></button>
      <p className="store-product-benefit">{product.benefits[0]}</p>
      <div className="store-product-colors"><div>{product.colors?.map(c=><button key={c} title={c} aria-label={`Elegir color ${c}`} aria-pressed={c===color} onClick={()=>setColor(c)} className={`store-swatch ${c===color?"selected":""}`} style={{background:c==="Blanco"?"#fff":c==="Azul"?"#245bbd":"#26282c"}}>{c===color&&<Check size={11} color={c==="Blanco"?"#222":"white"}/>}</button>)}<span>{color}</span></div></div>
      <div className="store-product-bottom">
        <strong className="store-product-price">{product.priceEfectivo}</strong><p className="store-product-payment">Efectivo o transferencia</p>
        <p className="store-product-mp">{formatPrice(mercadoPagoTotal(parsePrice(product.priceEfectivo)))} con Mercado Pago (+5%)</p>
        <button className="store-product-add" disabled={added} onClick={()=>{addItem({name:product.name,color,priceEfectivo:product.priceEfectivo,priceTarjeta:product.priceTarjeta});setAdded(true);setTimeout(()=>setAdded(false),1600)}}>{added?<Check size={17}/>:<ShoppingCart size={17}/>} {added?"Agregado al carrito":"Agregar al carrito"}</button>
        <button className="store-product-detail" onClick={onOpenDetail} aria-label={`Ver detalles y medidas de ${product.name}`}>Ver detalles y medidas <ArrowRight size={16}/></button>
      </div>
    </div>
  </article>
}
