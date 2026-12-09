import Image from "next/image"
import { ArrowRight, MessageCircle, Truck, Factory, PackageCheck } from "lucide-react"

export function Hero() {
  return <section className="store-hero" aria-labelledby="store-hero-title">
    <div className="store-container">
      <div className="store-hero-layout">
        <div className="store-hero-banner"><Image src="/hero-banner.png" alt="Gonzalez Distribuidora: mesas, sillas plegables, percheros y carretas para tu hogar y negocio" width={1672} height={941} priority sizes="(max-width: 767px) 100vw, 68vw" className="h-auto w-full object-contain" /></div>
        <div className="store-hero-offer">
          <p className="store-label light"><span /> DIRECTO DE FÁBRICA</p>
          <h1 id="store-hero-title">Tu hogar.<br />Tu negocio.<br /><span>Bien equipado.</span></h1>
          <p>Productos de metal para el día a día. Elegí lo que necesitás y comprá sin vueltas.</p>
          <a href="#productos" className="store-button white">Ver productos y precios <ArrowRight size={18} /></a>
          <a href="https://wa.me/543412714029" target="_blank" rel="noopener noreferrer" className="store-hero-contact"><MessageCircle size={16} /> Consultar por WhatsApp</a>
        </div>
      </div>
      <div className="store-service-strip">
        {[{icon:Truck,title:"Envío gratis en Rosario",detail:"También enviamos al resto del país."},{icon:Factory,title:"Fabricación propia",detail:"De nuestro taller a tu casa o negocio."},{icon:PackageCheck,title:"Entrega inmediata",detail:"Coordinamos tu entrega por WhatsApp."}].map(({icon:Icon,title,detail}) => <div key={title}><Icon size={27} strokeWidth={1.5} /><span><strong>{title}</strong><small>{detail}</small></span></div>)}
      </div>
    </div>
  </section>
}
