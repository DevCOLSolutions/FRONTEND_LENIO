"use client"

import { useEffect, useState } from "react"

interface Blob {
  color: string
  left: number
  top: number
  width: number
  height: number
  duration: number
  delay: number
}

const COLORS = ["bg-primary/25", "bg-brand-yellow/25", "bg-brand-orange/20", "bg-primary/15"]

/**
 * Nube difuminada con los colores de Lenio detrás del cuadro principal. Son manchas de tamaño y posición
 * distintos, sin recortar, que flotan despacio; el azar solo se calcula en el navegador.
 */
export default function ComposerGlow() {
  const [blobs, setBlobs] = useState<Blob[]>([])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el azar solo se calcula en el navegador, no al renderizar
    setBlobs(
      COLORS.map((color, index) => ({
        color,
        left: -5 + index * 24 + Math.random() * 18,
        top: -40 + Math.random() * 110,
        width: 180 + Math.random() * 220,
        height: 110 + Math.random() * 130,
        duration: 9 + Math.random() * 8,
        delay: Math.random() * -10,
      }))
    )
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {blobs.map((blob, index) => (
        <div
          key={index}
          className={`absolute animate-pulse rounded-[50%] blur-[70px] ${blob.color}`}
          style={{
            left: `${blob.left}%`,
            top: `${blob.top}%`,
            width: blob.width,
            height: blob.height,
            animationDuration: `${blob.duration}s`,
            animationDelay: `${blob.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
