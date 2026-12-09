"use client"
import Image from "next/image"
import type { ProductPhoto as Photo } from "@/lib/products"

// Always show the full original image, including its text and branding.
export function ProductPhoto({ photo, className = "", sizes = "33vw", priority = false }: { photo: Photo; className?: string; sizes?: string; priority?: boolean }) {
  return <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={`object-contain ${className}`} />
}
