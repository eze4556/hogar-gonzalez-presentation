import { ArrowRight, MessageCircle, MapPin, Check, ShoppingCart, CreditCard, Truck } from "lucide-react"
import { SHIPPING_OPTIONS } from "@/lib/pricing"

export function StoreInfo() {
  return <>
    <section className="store-business"><div className="store-container"><div><p className="store-label light">PARA TU NEGOCIO</p><h2>¿Equipás un bar,<br/>un local o una oficina?</h2><p>Contanos qué necesitás. Te asesoramos con los productos, las cantidades y la entrega.</p></div><a href="https://wa.me/543412714029?text=Hola%2C%20quiero%20asesoramiento%20para%20equipar%20mi%20negocio" target="_blank" rel="noopener noreferrer" className="store-button white">Consultar por mi negocio <ArrowRight size={18}/></a></div></section>
    <section className="store-purchase-info"><div className="store-container store-info-columns">
      <div id="como-comprar"><p className="store-label">SIN CREAR UNA CUENTA</p><h2>De tu carrito<br/>a tu puerta.</h2><ol className="store-buy-steps">{[{icon:ShoppingCart,title:"Elegí y agregá",text:"Mirá las imágenes originales, elegí el color y sumá tus productos al carrito."},{icon:CreditCard,title:"Confirmá tu compra",text:"Coordiná por WhatsApp el pago en efectivo o transferencia. Mercado Pago suma un 5%."},{icon:Truck,title:"Coordinamos la entrega",text:"Tenemos entrega inmediata. Confirmamos el día y horario según tu destino."}].map(({icon:Icon,title,text},i)=><li key={title}><span className="store-step-number">0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div><Icon size={20}/></li>)}</ol></div>
      <div id="envios" className="store-delivery"><p className="store-label">ROSARIO Y TODO EL PAÍS</p><h2>Tu envío, bien claro.</h2><div className="store-shipping-table">{SHIPPING_OPTIONS.map(option=><div key={option.id}><span><MapPin size={16}/>{option.label}</span><strong className={option.cost===0?"free":""}>{option.cost===0?"GRATIS":option.hint}</strong></div>)}</div><p>Al resto del país enviamos por Via Cargo. Confirmamos el costo antes de pagar.</p><a href="https://wa.me/543412714029?text=Hola%2C%20quiero%20consultar%20un%20env%C3%ADo" target="_blank" rel="noopener noreferrer">Consultar mi envío <ArrowRight size={16}/></a><div className="store-delivery-note"><Check size={17}/><span>Fabricación propia en metal.<br/><strong>Gonzalez Distribuidora · Rosario, Santa Fe.</strong></span></div></div>
    </div></section>
  </>
}
