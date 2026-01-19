"use client"

import Image from "next/image"
import { MessageCircle, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react"
import { useState, useEffect } from "react"

export default function Home() {
  const [mesaIndex, setMesaIndex] = useState(0)
  const [sillaIndex, setSillaIndex] = useState(0)
  const [comboIndex, setComboIndex] = useState(0)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)

  const whatsappNumber = "3412714029"
  const whatsappMessage = encodeURIComponent(
    "Hola, me interesa conocer más sobre tus mesas y sillas plegables premium.",
  )
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  const mesaImages = ["/images/4ff8e8db-1269-41b9-b8d0.jpeg", "/images/balcony-white.jpg"]
  const sillaImages = [
    "/images/a378eb43-20a6-4d66-b30e.jpeg",
    "/images/field-black.jpg",
    "/images/balcony-black.jpg",
  ]
  const comboImages = [
    "/images/4ff8e8db-1269-41b9-b8d0.jpeg",
    "/images/a378eb43-20a6-4d66-b30e.jpeg",
    "/images/balcony-white.jpg",
  ]

  const precios = {
    silla: 52000,
    mesa: 55000,
    combo: 140000,
  }
  const precioSeparado = precios.mesa + precios.silla * 2
  const ahorro = precioSeparado - precios.combo

  // Timers de carrusel
  useEffect(() => {
    const mesaTimer = setInterval(() => {
      setMesaIndex((prev) => (prev + 1) % mesaImages.length)
    }, 5000)
    return () => clearInterval(mesaTimer)
  }, [mesaImages.length])

  useEffect(() => {
    const sillaTimer = setInterval(() => {
      setSillaIndex((prev) => (prev + 1) % sillaImages.length)
    }, 5000)
    return () => clearInterval(sillaTimer)
  }, [sillaImages.length])

  useEffect(() => {
    const comboTimer = setInterval(() => {
      setComboIndex((prev) => (prev + 1) % comboImages.length)
    }, 5000)
    return () => clearInterval(comboTimer)
  }, [comboImages.length])

  // Deshabilitar scroll cuando el modal está abierto
  useEffect(() => {
    if (selectedImage) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
  }, [selectedImage])

  // Manejar tecla Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedImage(null)
        setZoom(1)
      }
    }
    if (selectedImage) window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [selectedImage])

  const CarouselButton = ({ direction, onClick }: { direction: string; onClick: () => void }) => (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className="absolute top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-black rounded-full p-2.5 transition-all shadow-xl hover:scale-110 active:scale-95"
      style={{ [direction]: "12px" }}
    >
      {direction === "left" ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
    </button>
  )

  const Carousel = ({
    images,
    currentIndex,
    onNext,
    onPrev,
    onSetIndex,
  }: {
    images: string[]
    currentIndex: number
    onNext: () => void
    onPrev: () => void
    onSetIndex: (index: number) => void
  }) => (
    <div
      className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl cursor-zoom-in group bg-slate-200"
      onClick={() => {
        setSelectedImage(images[currentIndex])
        setZoom(1)
      }}
    >
      <Image
        src={images[currentIndex] || "/placeholder.svg"}
        alt="Producto"
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        priority
      />

      {/* Overlay con icono de zoom */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center pointer-events-none">
        <div className="bg-white/20 backdrop-blur-md rounded-full p-4 opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300">
          <ZoomIn size={32} className="text-white drop-shadow-lg" />
        </div>
      </div>

      <CarouselButton direction="left" onClick={onPrev} />
      <CarouselButton direction="right" onClick={onNext} />

      {/* Dots */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20 bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full"
        onClick={(e) => e.stopPropagation()}
      >
        {images.map((_, idx) => (
          <button
            key={idx}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? "bg-white w-6" : "bg-white/40 hover:bg-white/60"}`}
            onClick={() => onSetIndex(idx)}
          />
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <header className="sticky top-0 bg-white/80 backdrop-blur-md shadow-sm z-50">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">HOGAR GONZALEZ</h1>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">Muebles Plegables Premium</p>
          </div>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            <MessageCircle size={18} />
            <span className="hidden sm:inline">Contactar</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 sm:py-24 px-6 sm:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 text-balance leading-tight">
            Mesas y Sillas Plegables Premium
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 mb-12 text-balance max-w-2xl mx-auto">
            La solución perfecta para eventos, negocios y espacios versátiles
          </p>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl"
          >
            <MessageCircle size={24} />
            Ver disponibilidad
          </a>
        </div>
      </section>

      {/* Mesa Plegable */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Carousel */}
            <div className="flex justify-center">
              <Carousel
                images={mesaImages}
                currentIndex={mesaIndex}
                onNext={() => setMesaIndex((prev) => (prev + 1) % mesaImages.length)}
                onPrev={() => setMesaIndex((prev) => (prev - 1 + mesaImages.length) % mesaImages.length)}
                onSetIndex={setMesaIndex}
              />
            </div>

            {/* Info */}
            <div className="flex flex-col justify-center">
              <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Mesa Plegable</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Diseñada para máxima versatilidad y comodidad. Perfecta para comedores, eventos al aire libre y espacios
                comerciales.
              </p>

              {/* Specs */}
              <div className="space-y-4 mb-10">
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                  <span className="text-3xl font-bold text-gray-900">60 cm</span>
                  <span className="text-gray-600">de ancho</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                  <span className="text-3xl font-bold text-gray-900">70 cm</span>
                  <span className="text-gray-600">de alto</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                  <span className="inline-block px-3 py-1 bg-gray-900 text-white rounded-full text-sm font-semibold">
                    Blanco y Negro
                  </span>
                  <span className="text-gray-600">Dos colores disponibles</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="inline-block px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-semibold">
                    Premium
                  </span>
                  <span className="text-gray-600">Calidad garantizada</span>
                </div>
              </div>

              {/* Price */}
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6 rounded-xl mb-8 shadow-lg">
                <p className="text-sm opacity-90 mb-2">Precio</p>
                <p className="text-4xl font-bold">${precios.mesa.toLocaleString("es-AR")}</p>
              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl w-fit"
              >
                <MessageCircle size={24} />
                Comprar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Sillas Plegables */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Info */}
            <div className="flex flex-col justify-center lg:order-2">
              <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Sillas Plegables</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Robustas y cómodas con capacidad de carga excepcional. Ideales para usar con nuestras mesas plegables.
              </p>

              {/* Specs */}
              <div className="space-y-4 mb-10">
                <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm">
                  <span className="text-3xl font-bold text-gray-900">120 kg</span>
                  <span className="text-gray-600">capacidad máxima</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm">
                  <div className="flex gap-2">
                    <span className="inline-block w-6 h-6 bg-gray-900 rounded-lg"></span>
                    <span className="inline-block w-6 h-6 bg-white border-2 border-gray-900 rounded-lg"></span>
                  </div>
                  <span className="text-gray-600">Colores disponibles</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm">
                  <span className="inline-block px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-semibold">
                    Premium
                  </span>
                  <span className="text-gray-600">Estructura resistente</span>
                </div>
              </div>

              {/* Price */}
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6 rounded-xl mb-8 shadow-lg">
                <p className="text-sm opacity-90 mb-2">Precio por unidad</p>
                <p className="text-4xl font-bold">${precios.silla.toLocaleString("es-AR")}</p>
              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl w-fit"
              >
                <MessageCircle size={24} />
                Comprar por WhatsApp
              </a>
            </div>

            {/* Carousel */}
            <div className="flex justify-center lg:order-1">
              <Carousel
                images={sillaImages}
                currentIndex={sillaIndex}
                onNext={() => setSillaIndex((prev) => (prev + 1) % sillaImages.length)}
                onPrev={() => setSillaIndex((prev) => (prev - 1 + sillaImages.length) % sillaImages.length)}
                onSetIndex={setSillaIndex}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Combo - Destacado */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Carousel */}
            <div className="flex justify-center">
              <Carousel
                images={comboImages}
                currentIndex={comboIndex}
                onNext={() => setComboIndex((prev) => (prev + 1) % comboImages.length)}
                onPrev={() => setComboIndex((prev) => (prev - 1 + comboImages.length) % comboImages.length)}
                onSetIndex={setComboIndex}
              />
            </div>

            {/* Info */}
            <div className="flex flex-col justify-center text-white">
              <div className="mb-6">
                <p className="text-sm opacity-80 mb-2">¡LA MEJOR OFERTA!</p>
                <h3 className="text-3xl sm:text-4xl font-bold">Combo Completo</h3>
              </div>

              <p className="text-lg text-gray-200 mb-8 leading-relaxed">Mesa Plegable + 2 Sillas Plegables</p>

              {/* Pricing */}
              <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl mb-8 border border-white/20 shadow-xl">
                <p className="text-sm text-gray-200 mb-3">Precio por separado</p>
                <p className="text-lg text-gray-300 line-through mb-4">${precioSeparado.toLocaleString("es-AR")}</p>

                <div className="border-t border-white/20 pt-4 mb-4">
                  <p className="text-sm text-gray-200 mb-2">Tu precio en combo</p>
                  <p className="text-5xl font-bold text-white mb-2">${precios.combo.toLocaleString("es-AR")}</p>
                </div>

                <div className="bg-emerald-500 text-white px-4 py-3 rounded-lg inline-block font-bold text-lg shadow-lg">
                  Ahorras ${ahorro.toLocaleString("es-AR")}
                </div>
              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl w-fit"
              >
                <MessageCircle size={24} />
                Comprar Combo
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-balance">
              ¿Por qué elegir HOGAR GONZALEZ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Calidad Premium",
                description: "Materiales de primera calidad que garantizan durabilidad y resistencia en el tiempo.",
              },
              {
                title: "Diseño Moderno",
                description: "Colores blanco y negro que se adaptan a cualquier estilo y ambiente.",
              },
              {
                title: "Portabilidad",
                description: "Plegables y fáciles de transportar, ideales para eventos y espacios versátiles.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-slate-50 to-white p-8 rounded-xl shadow-sm border border-slate-200 text-center hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl sm:text-5xl font-bold mb-6 text-balance">¿Listo para tu compra?</h2>
          <p className="text-xl text-gray-200 mb-12 text-balance max-w-2xl mx-auto">
            Consulta disponibilidad, precios especiales y promociones exclusivas
          </p>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-10 py-5 rounded-full font-bold text-xl transition-all shadow-xl hover:shadow-2xl"
          >
            <MessageCircle size={28} />
            Escribir por WhatsApp
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 text-center md:text-left">
            <div>
              <p className="text-lg font-semibold text-emerald-400 mb-2">📦 Envíos Gratis</p>
              <p className="text-gray-300">En Rosario</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-emerald-400 mb-2">✓ Calidad Asegurada</p>
              <p className="text-gray-300">Garantía en todos nuestros productos</p>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center">
            <p className="text-gray-400">
              © 2026 HOGAR GONZALEZ - Muebles Plegables Premium | Todos los derechos reservados
            </p>
          </div>
        </div>
      </footer>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 z-[1000] flex flex-col"
          onClick={() => {
            setSelectedImage(null)
            setZoom(1)
          }}
        >
          {/* Header con controles */}
          <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-black/50 to-transparent z-20 flex items-center justify-between px-6 pointer-events-none">
            <div className="flex gap-3 pointer-events-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setZoom(Math.max(1, zoom - 0.2))
                }}
                className="bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all backdrop-blur-md"
              >
                <ZoomOut size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setZoom(Math.min(4, zoom + 0.2))
                }}
                className="bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all backdrop-blur-md"
              >
                <ZoomIn size={24} />
              </button>
              <div className="bg-white/10 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center backdrop-blur-md">
                {Math.round(zoom * 100)}%
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation()
                setSelectedImage(null)
                setZoom(1)
              }}
              className="bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all backdrop-blur-md pointer-events-auto"
            >
              <X size={32} />
            </button>
          </div>

          {/* Área de la imagen con scroll para zoom */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div
              className="relative min-w-full min-h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative transition-transform duration-200 ease-out p-10"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                  cursor: zoom > 1 ? "grab" : "default",
                }}
              >
                <Image
                  src={selectedImage || "/placeholder.svg"}
                  alt="Producto ampliado"
                  width={1200}
                  height={900}
                  className="rounded-lg shadow-2xl object-contain max-h-[85vh] w-auto"
                  priority
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-sm bg-black/40 backdrop-blur-md px-6 py-2 rounded-full pointer-events-none">
            {zoom > 1 ? "Puedes desplazarte para ver detalles" : "Presiona ESC para cerrar"}
          </div>
        </div>
      )}
    </div>
  )
}
