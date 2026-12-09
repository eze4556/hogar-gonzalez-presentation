import { formatPrice, mercadoPagoTotal, parsePrice } from "./pricing"

export interface Product {
  description?: string
  gallery?: ProductPhoto[]
  name: string
  benefits: string[]
  specs: string[]
  priceEfectivo: string
  priceTarjeta: string
  colors?: string[]
  image?: string
  colorImages?: Record<string, string>
  stockLimitado?: boolean
  entregaRapida?: string
  bestSeller?: boolean
  trending?: boolean
  category: string
}

export interface ProductPhoto {
  src: string
  alt: string
}

const catalog: Product[] = [
  {
    name: "Mesa Plegable",
    category: "mesas",
    bestSeller: true,
    benefits: ["Ideal bares, balcones y jardines", "Facil de plegar y guardar", "Plegable"],
    specs: [
      "Diametro 60 cm",
      "Altura 70 cm",
      "Patas cano 7/8",
      "Peso 3.9 kg",
    ],
    colors: ["Negro", "Blanco"],
    colorImages: {
      Negro: "/NUEVAS%20FOTOS/MESAPLEGABLENEGRA.png",
      Blanco: "/NUEVAS%20FOTOS/MESAPLEGABLEBLANCA.png",
    },
    image: "/NUEVAS%20FOTOS/MESAPLEGABLENEGRA.png",
    priceEfectivo: "$59.000",
    priceTarjeta: "$61.950",
  },
  {
    name: "Silla Caño Plegable",
    category: "sillas",
    benefits: ["Ideal para exteriores", "Pintura epoxi", "Fácil de plegar y guardar"],
    specs: [
      "Caño 7/8 patas",
      "Caño 10 x 20 en respaldo y asiento",
      "Medidas abierta y plegada: consultar",
      "Pintura epoxi",
      "Peso 3.7 kg",
    ],
    colors: ["Negro", "Blanco"],
    colorImages: {
      Negro: "/NUEVAS%20FOTOS/SILLAPLEGABLENGRA.png",
      Blanco: "/NUEVAS%20FOTOS/SILLAPLEGABLEBLANCA.png",
    },
    image: "/NUEVAS%20FOTOS/SILLAPLEGABLENGRA.png",
    priceEfectivo: "$52.000",
    priceTarjeta: "$54.600",
  },
  {
    name: "Juego Plegable Mesa + 2 Sillas",
    category: "juegos",
    bestSeller: true,
    benefits: ["Mesa soporta 150 kg", "Sillas soportan 250 kg", "Ideal bares, balcones y jardines", "Plegables"],
    specs: [
      "Mesa diametro 60 cm",
      "Altura 70 cm",
      "Caño 7/8 patas",
      "Peso total aprox 11.3 kg",
    ],
    colors: ["Negro", "Blanco"],
    colorImages: {
      Negro: "/NUEVAS%20FOTOS/JUEGOPLEGABLENEGRO.png",
      Blanco: "/NUEVAS%20FOTOS/JUEGOPLEGABLEBLANCO.png",
    },
    image: "/NUEVAS%20FOTOS/JUEGOPLEGABLENEGRO.png",
    priceEfectivo: "$150.000",
    priceTarjeta: "$157.500",
  },
  {
    name: "Carreta Fija Reforzada 200kg",
    category: "carretas",
    benefits: ["Muy reforzada", "Sube cordones con facilidad", "Fabricante directo"],
    specs: [
      "Soporta 200 kg",
      "Ruedas de 25 cm",
      "Altura 1.40 m",
      "Base 40 x 25 cm",
      "Metal resistente",
    ],
    colors: ["Negro", "Azul"],
    image: "/NUEVAS%20FOTOS/CARRETASFIJASREFORZADAS.png",
    priceEfectivo: "$75.000",
    priceTarjeta: "$84.000",
  },
  {
    name: "Perchero de Pie",
    category: "percheros",
    benefits: ["Elegante y funcional", "Resistente y estable", "Ideal dormitorio, living y recibidor"],
    specs: [
      "Material: Caño metalico",
      "Altura 152 cm",
      "Ancho 30 cm",
      "8 ganchos",
    ],
    colors: ["Negro", "Blanco"],
    image: "/NUEVAS%20FOTOS/PERCHERODEPIECOMUN.png",
    priceEfectivo: "$45.000",
    priceTarjeta: "$47.250",
  },
  {
    name: "Perchero Nordico",
    category: "percheros",
    bestSeller: true,
    trending: true,
    benefits: ["Diseno nordico minimalista", "Resistente y estable", "Ideal dormitorio, living y recibidor"],
    specs: [
      "Material: Caño metalico",
      "Diseno arbol nordico",
      "Color negro o blanco",
    ],
    colors: ["Negro", "Blanco"],
    image: "/NUEVAS%20FOTOS/PERCHERONORDICO.png",
    priceEfectivo: "$45.000",
    priceTarjeta: "$47.250",
  },
]

export const products: Product[] = catalog.map(product => ({
  ...product,
  entregaRapida: "Entrega inmediata",
  description: product.category === "juegos" ? "Resolvé tu balcón, patio o espacio del bar con una mesa y dos sillas que podés plegar cuando no las usás." : product.category === "sillas" ? "Una silla de caño plegable con pintura epoxi, ideal para exteriores. Fácil de guardar cuando necesitás recuperar espacio." : product.category === "mesas" ? "Una mesa de 60 cm de diámetro para armar tu rincón de café y plegar cuando necesitás más espacio." : product.category === "carretas" ? "Mové mercadería con una carreta reforzada de metal. Consultanos por el modelo y color para tu trabajo." : "Dale un lugar a abrigos y accesorios con un perchero de metal para tu dormitorio, local o recibidor.",
  gallery: [...new Set([product.image!, ...Object.values(product.colorImages ?? {})])].map(src => ({ src, alt: product.name + (Object.entries(product.colorImages ?? {}).find(([, image]) => image === src)?.[0] ? " · " + Object.entries(product.colorImages ?? {}).find(([, image]) => image === src)![0] : "") })),
  priceTarjeta: formatPrice(mercadoPagoTotal(parsePrice(product.priceEfectivo))),
}))

export function getProductPhoto(product: Product, color?: string): ProductPhoto {
  return { src: product.colorImages?.[color ?? ""] ?? product.image ?? "/placeholder.svg", alt: product.name + (color ? " · " + color : "") }
}

export function getComboSavings(product: Product) {
  if (product.category !== "juegos") return null
  const table = products.find(p => p.category === "mesas")
  const chair = products.find(p => p.category === "sillas")
  if (!table || !chair) return null
  const separate = parsePrice(table.priceEfectivo) + 2 * parsePrice(chair.priceEfectivo)
  const saving = separate - parsePrice(product.priceEfectivo)
  return saving > 0 ? { separate, saving } : null
}

export function findProductByName(name: string) {
  return products.find((product) => product.name === name)
}
