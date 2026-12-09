const faqs=[
  {q:"¿Cómo hago una compra?",a:"Agregá los productos al carrito y elegí tu destino. Podés confirmar el pedido por WhatsApp y coordinar el pago. Cuando el pago online esté habilitado, también vas a poder finalizar con Mercado Pago."},
  {q:"¿Tienen entrega inmediata?",a:"Sí, tenemos entrega inmediata. Consultá disponibilidad del producto y color; coordinamos el día y horario según tu destino por WhatsApp."},
  {q:"¿Cuánto cuesta el envío?",a:"En Rosario el envío es gratis. Baigorria y Gálvez: $3.000. Para el resto del país cotizamos el envío por Via Cargo antes de pagar."},
  {q:"¿El precio cambia según cómo pague?",a:"El precio principal corresponde a efectivo o transferencia. Mercado Pago tiene un 5% de recargo, que se muestra en cada producto y en el carrito."},
  {q:"¿Puedo consultar medidas o comprar varias unidades?",a:"Sí. Escribinos al 341 271-4029 y te ayudamos con las medidas, colores, cantidades y condiciones de entrega."},
  {q:"¿Cómo consulto por un cambio o un problema?",a:"Contactanos por WhatsApp con el detalle de tu compra. También podés pedir las condiciones de cambios antes de comprar."},
]
export function FaqSection(){
  return <section id="preguntas" className="store-faq"><div className="store-container store-faq-layout"><div><p className="store-label">ANTES DE COMPRAR</p><h2>Resolvemos<br/>tus dudas.</h2><p>¿Necesitás saber algo más?<br/><a href="https://wa.me/543412714029" target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp ↗</a></p></div><div className="store-faq-list">{faqs.map((f,i)=><details key={f.q}><summary><span className="store-faq-number">0{i+1}</span>{f.q}<span className="store-faq-plus">+</span></summary><p>{f.a}</p></details>)}</div></div></section>
}
