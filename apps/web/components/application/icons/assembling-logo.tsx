"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export interface AssemblingPiece {
    id: string
    /** De dónde llega la pieza (en unidades del logo) y cuánto gira antes de encajar. */
    from: { x: number; y: number; rotation: number }
    children: React.ReactNode
}

interface AssemblingLogoProps {
    viewBox: string
    width: number
    height: number
    pieces: AssemblingPiece[]
    /** Velocidad de la animación: 1 es la normal, menos de 1 la hace más lenta y calmada. */
    speed?: number
}

/**
 * Logo hecho de piezas que llegan girando, encajan y se mantienen un instante; mientras siga cargando se separan y se arman otra vez.
 * Si la persona prefiere menos movimiento, se ve el logo quieto.
 */
export function AssemblingLogo({ viewBox, width, height, pieces, speed = 1 }: AssemblingLogoProps) {
    const svgRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
        const svg = svgRef.current
        if (!svg) return
        const nodes = svg.querySelectorAll<SVGGElement>("[data-piece]")
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const origin = new Map(pieces.map((p) => [p.id, p.from]))
        const ctx = gsap.context(() => {
            nodes.forEach((el) => {
                const from = origin.get(el.dataset.piece ?? "")
                if (from) gsap.set(el, { x: from.x, y: from.y, rotation: from.rotation, scale: 0.4, opacity: 0, transformOrigin: "50% 50%" })
            })

            const tl = gsap.timeline({ repeat: -1 })
            tl.timeScale(speed)
            tl.to(nodes, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.75, ease: "back.out(1.5)", stagger: 0.12 })
            tl.to(svg, { scale: 1.06, duration: 0.25, ease: "power1.out", transformOrigin: "50% 50%" }, ">0.05")
            tl.to(svg, { scale: 1, duration: 0.3, ease: "power1.inOut" })
            tl.to({}, { duration: 0.35 })
            tl.to(nodes, {
                x: (_: number, el: SVGElement) => (origin.get(el.dataset.piece ?? "")?.x ?? 0) * 0.6,
                y: (_: number, el: SVGElement) => (origin.get(el.dataset.piece ?? "")?.y ?? 0) * 0.6,
                rotation: (_: number, el: SVGElement) => (origin.get(el.dataset.piece ?? "")?.rotation ?? 0) * 0.6,
                scale: 0.6,
                opacity: 0,
                duration: 0.45,
                ease: "power2.in",
                stagger: 0.05,
            })
        }, svg)

        return () => ctx.revert()
        // Las piezas son constantes del módulo que lo usa; solo se arma una vez al montar.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <svg ref={svgRef} viewBox={viewBox} fill="none" overflow="visible" width={width} height={height} aria-hidden="true">
            {pieces.map((piece) => (
                <g key={piece.id} data-piece={piece.id}>
                    {piece.children}
                </g>
            ))}
        </svg>
    )
}
