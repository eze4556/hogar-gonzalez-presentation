import { ArrowUpRight, MessageCircle } from "lucide-react"
export function Footer() {
  return <footer className="store-footer"><div className="store-container"><div className="store-footer-grid">
    <div className="store-footer-brand"><strong>GONZALEZ<span>DISTRIBUIDORA</span></strong><p>Productos de metal para tu hogar y negocio.<br/>Fabricación propia. Rosario, Santa Fe.</p></div>
    <div><h3>Encontrá lo que buscás</h3><a href="#productos">Ver productos <ArrowUpRight size={13}/></a><a href="#mercado-libre">Comprar en Mercado Libre</a><a href="#como-comprar">Cómo comprar</a><a href="#envios">Envíos y entregas</a><a href="#preguntas">Preguntas frecuentes</a></div>
    <div><h3>Hablemos</h3><a href="https://wa.me/543412714029" target="_blank" rel="noopener noreferrer" className="store-footer-phone"><MessageCircle size={19}/>341 271-4029</a><p>Te ayudamos a elegir y coordinar tu compra.</p><span className="store-footer-location">ROSARIO · SANTA FE · ARGENTINA</span></div>
  </div><div className="store-footer-bottom"><p>© {new Date().getFullYear()} Gonzalez Distribuidora.</p><span>Efectivo · Transferencia · Mercado Pago</span></div></div></footer>
}
