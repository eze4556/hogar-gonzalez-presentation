import { MapPin, Truck } from "lucide-react"
export function TrustBar() {
  return <div className="store-topline"><div className="store-container"><span><Truck size={14} /> ENVÍO GRATIS EN ROSARIO</span><span className="store-topline-detail">Fabricación propia · Entrega inmediata</span><span className="store-topline-location"><MapPin size={13} /> Rosario, Santa Fe</span></div></div>
}
