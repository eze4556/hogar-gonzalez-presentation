"use client"

import { products } from "@/lib/products"
import { PrintButton } from "@/components/print-button"

export default function CatalogoPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-slate-900 print:px-0 print:py-0">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-start justify-between border-b-2 border-blue-700 pb-6 print:mb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-blue-800">GONZALEZ DISTRIBUIDORA</h1>
            <p className="mt-1 text-sm text-slate-600">Catálogo de productos · Precios de contado</p>
          </div>
          <PrintButton />
        </header>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {products.map((product) => (
            <article key={product.name} className="break-inside-avoid rounded-xl border border-slate-200 p-5 shadow-sm print:rounded-none print:shadow-none">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-700">{product.category}</p>
                  <h2 className="text-xl font-bold">{product.name}</h2>
                </div>
                <p className="whitespace-nowrap text-xl font-extrabold text-blue-700">{product.priceEfectivo}</p>
              </div>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
                {product.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
              </ul>
              {product.specs.length > 0 && (
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
                  {product.specs.join(" · ")}
                </p>
              )}
            </article>
          ))}
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
          Precios expresados para pago en efectivo o transferencia. Consultá disponibilidad y envíos por WhatsApp.
        </footer>
      </div>
    </main>
  )
}

export const dynamic = "force-static"
