import { ArrowUpRight, CreditCard, Truck } from "lucide-react"
import { formatPrice } from "@/lib/pricing"
import { tableMarketplaceOptions } from "@/lib/table-marketplace"

export function TableMarketplaceOption() {
  return (
    <div className="table-marketplace-option">
      <p className="table-marketplace-label">También podés comprarla por Mercado Libre</p>
      {tableMarketplaceOptions.map(option => (
        <div key={option.url} className="table-marketplace-plan">
          <p className="table-marketplace-installments">
            <CreditCard size={20} aria-hidden="true" />
            <span>{option.installments} cuotas de <strong>{formatPrice(option.installmentAmount)}</strong></span>
          </p>
          {option.installments === 9 && <p className="table-marketplace-terms">Aproximadamente $18.000 por cuota.</p>}
          <p className="table-marketplace-total">Precio publicado {formatPrice(option.total)}</p>
          <p className="table-marketplace-terms">Mismo precio en {option.installments} cuotas.</p>
          {option.freeShipping && <p className="table-marketplace-shipping"><Truck size={19} aria-hidden="true" /> Envío gratis</p>}
          <a href={option.url} target="_blank" rel="noopener noreferrer" className="table-marketplace-button" aria-label={`Comprar mesa plegable en ${option.installments} cuotas por Mercado Libre`}>
            Comprar en {option.installments} cuotas <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      ))}
    </div>
  )
}
