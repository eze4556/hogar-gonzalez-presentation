import type { Metadata, Viewport } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import { CommerceAnalytics } from '@/components/commerce-analytics'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", weight: ["400","500","600","700","800"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  referrer: 'no-referrer',
  title: 'Gonzalez Distribuidora | Mesas, sillas y metal para el hogar',
  description: 'Comprá mesas y sillas plegables, percheros y carretas. Precio de lista por transferencia. Mercado Pago +5%. Envío gratis en Rosario.',
  icons: {
    icon: '/logo-gonzalez.png',
    shortcut: '/logo-gonzalez.png',
    apple: '/logo-gonzalez.png',
  },
  openGraph: {
    title: 'Gonzalez Distribuidora - Web Oficial',
    description: 'Productos plegables, resistentes y listos para usar. Mesas, sillas, carretas, percheros y mas.',
    images: [{ url: '/hero-productos.png', width: 1280, height: 720, alt: 'Productos de Gonzalez Distribuidora' }],
    type: 'website',
  },
}

export const viewport: Viewport = {
    themeColor: '#2449b6',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="scroll-smooth bg-background">
      <body className={`${inter.variable} ${dmSans.variable} font-sans antialiased`}>
        {children}
        <CommerceAnalytics />
      </body>
    </html>
  )
}
