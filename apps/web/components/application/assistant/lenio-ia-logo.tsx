"use client"

import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

/** Logo del agente de Lenio (public/iconos-lenio/lenioIa.png). Si la imagen no está, muestra la esfera de colores de Lenio. */
export function LenioIaLogo({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <span aria-hidden="true" className={cn("block shrink-0 rounded-full bg-linear-to-br from-primary via-brand-yellow to-brand-orange", className)} />
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- logo local de Lenio
    <img
      ref={(img) => {
        // Si la imagen falló antes de que React la conectara, el evento de error ya pasó.
        if (img?.complete && img.naturalWidth === 0) setFailed(true)
      }}
      src="/iconos-lenio/lenioIa.png"
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
      className={cn("block shrink-0 object-contain", className)}
    />
  )
}
