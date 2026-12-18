"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { LenioLoader } from "@/components/application/icons/lenio-loader"

/** Velocidad del logo en esta pantalla: más pausada que en los demás cargadores. */
const LOGO_SPEED = 0.55

/** La frase entra con un fundido suave cada vez que cambia. */
function Message({ text }: { text: string }) {
    const ref = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const tween = gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
        return () => {
            tween.kill()
        }
    }, [text])

    return (
        <span ref={ref} className="block text-base text-foreground">
            {text}
        </span>
    )
}

/**
 * Pantalla con el color del rail lateral y el logo animado que cubre todo mientras el espacio termina de cargar.
 * `message` es lo que Lenio dice en ese momento; sin frase solo se ve el logo (todavía no se sabe el nombre).
 */
export function WorkspaceEntryScreen({ message }: { message?: string }) {
    return (
        <div className="flex min-h-svh w-full items-center justify-center bg-shell">
            <LenioLoader inline size={112} minHeight="auto" speed={LOGO_SPEED} label={<span className="mt-6 block min-h-6">{message ? <Message text={message} /> : null}</span>} />
        </div>
    )
}
