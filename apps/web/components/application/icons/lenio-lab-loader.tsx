"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { cn } from "@workspace/ui/lib/utils"
import { LENIO_LAB_PIECES, LENIO_LAB_VIEWBOX } from "./lenio-lab-icon"

/** De dónde llega cada pieza (en unidades del logo) y cuánto gira, para que se armen desde las esquinas. */
const START: Record<string, { x: number; y: number; rotation: number }> = {
    navy: { x: -300, y: -240, rotation: -28 },
    mint: { x: 300, y: -220, rotation: 24 },
    green: { x: -300, y: 260, rotation: 22 },
    yellow: { x: 300, y: 300, rotation: -32 },
}

interface LenioLabLoaderProps {
    /** Texto bajo el logo; sin él solo se ve la animación. */
    label?: string
    className?: string
    /** Alto mínimo del área; por defecto ocupa buena parte de la pantalla para que el logo quede centrado. */
    minHeight?: string
    /** Tamaño del logo en píxeles. */
    size?: number
}

/**
 * Cargador de Lenio Lab: las cuatro piezas del logo llegan girando, encajan y se mantienen un instante.
 * Mientras siga cargando se separan y vuelven a armar; si el usuario prefiere menos movimiento, se ve el logo quieto.
 */
export function LenioLabLoader({ label, className, size = 96, minHeight = "60dvh" }: LenioLabLoaderProps) {
    const svgRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
        const svg = svgRef.current
        if (!svg) return
        const pieces = svg.querySelectorAll<SVGElement>("[data-piece]")
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            gsap.set(pieces, { clearProps: "all" })
            return
        }

        const ctx = gsap.context(() => {
            pieces.forEach((el) => {
                const from = START[el.dataset.piece ?? ""]
                if (from) gsap.set(el, { x: from.x, y: from.y, rotation: from.rotation, scale: 0.4, opacity: 0, transformOrigin: "50% 50%" })
            })

            const tl = gsap.timeline({ repeat: -1 })
            // Llegan y encajan.
            tl.to(pieces, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.75, ease: "back.out(1.5)", stagger: 0.12 })
            // El logo completo "respira" un instante.
            tl.to(svg, { scale: 1.06, duration: 0.25, ease: "power1.out", transformOrigin: "50% 50%" }, ">0.05")
            tl.to(svg, { scale: 1, duration: 0.3, ease: "power1.inOut" })
            tl.to({}, { duration: 0.35 })
            // Se separan para volver a armarse si aún está cargando.
            tl.to(pieces, {
                x: (_, el: SVGElement) => (START[el.dataset.piece ?? ""]?.x ?? 0) * 0.6,
                y: (_, el: SVGElement) => (START[el.dataset.piece ?? ""]?.y ?? 0) * 0.6,
                rotation: (_, el: SVGElement) => (START[el.dataset.piece ?? ""]?.rotation ?? 0) * 0.6,
                scale: 0.6,
                opacity: 0,
                duration: 0.45,
                ease: "power2.in",
                stagger: 0.05,
            })
        }, svg)

        return () => ctx.revert()
    }, [])

    return (
        <div role="status" aria-live="polite" style={{ minHeight }} className={cn("flex flex-col items-center justify-center gap-4", className)}>
            <svg ref={svgRef} viewBox={LENIO_LAB_VIEWBOX} fill="none" overflow="visible" width={size} height={size * (645 / 620)} aria-hidden="true">
                {LENIO_LAB_PIECES.map((piece) =>
                    "rect" in piece ? (
                        <rect key={piece.id} data-piece={piece.id} {...piece.rect} fill={piece.fill} />
                    ) : (
                        <path key={piece.id} data-piece={piece.id} d={piece.d} fill={piece.fill} />
                    )
                )}
            </svg>
            {label ? <p className="text-sm text-muted-foreground">{label}</p> : <span className="sr-only">Cargando</span>}
        </div>
    )
}

/**
 * Mantiene el cargador a la vista un tiempo mínimo aunque los datos lleguen al instante,
 * para que la animación alcance a armar el logo. El reloj corre al montar el componente.
 */
export function useMinimumLoader(isLoading: boolean, minMs = 1100) {
    const [elapsed, setElapsed] = useState(false)
    useEffect(() => {
        const timer = setTimeout(() => setElapsed(true), minMs)
        return () => clearTimeout(timer)
    }, [minMs])
    return isLoading || !elapsed
}
