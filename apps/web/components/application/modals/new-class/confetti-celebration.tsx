"use client"

import { useEffect } from "react"
import confetti from "canvas-confetti"
import { lenioPalette } from "@/lib/palette"

interface ConfettiCelebrationProps {
    colors?: string[]
}

const DEFAULT_COLORS = lenioPalette.map((color) => color.hex)

export function ConfettiCelebration({ colors = DEFAULT_COLORS }: ConfettiCelebrationProps) {
    useEffect(() => {
        // Disparo lateral simultáneo desde los lados
        const count = 50
        const defaults = {
            zIndex: 999999,
            colors,
            disableForReducedMotion: true,
            ticks: 200,
            gravity: 1.1,
            scalar: 0.9,
            shapes: ["square", "circle"] as confetti.Shape[],
        }

        // Cañón izquierdo hacia el centro
        confetti({
            ...defaults,
            particleCount: count,
            angle: 60,
            spread: 55,
            origin: { x: 0.05, y: 0.85 },
        })

        // Cañón derecho hacia el centro
        confetti({
            ...defaults,
            particleCount: count,
            angle: 120,
            spread: 55,
            origin: { x: 0.95, y: 0.85 },
        })

        return () => {
            confetti.reset()
        }
    }, [colors])

    return null
}
