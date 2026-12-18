"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { messagesForArea, type LoaderArea } from "@/lib/loader-messages"

/** Un texto que entra con un fundido suave cada vez que cambia. El espacio debajo del logo queda reservado para que nada salte. */
export function LoaderText({ text }: { text?: string }) {
    const ref = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el || !text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const tween = gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
        return () => {
            tween.kill()
        }
    }, [text])

    return (
        <span className="mt-6 block min-h-6">
            {text ? (
                <span ref={ref} className="block text-base text-foreground">
                    {text}
                </span>
            ) : null}
        </span>
    )
}

/**
 * La frase de Lenio para un área de la app. Con varias frases van pasando una tras otra, cada una el tiempo que le toca;
 * con `rotate={false}` se queda en la primera (para cargas cortas dentro de una sección).
 */
export function LoaderMessage({ area, rotate = true }: { area: LoaderArea; rotate?: boolean }) {
    const messages = messagesForArea(area)
    const [index, setIndex] = useState(0)

    useEffect(() => {
        if (!rotate || messages.length < 2) return
        const timer = setTimeout(() => setIndex((i) => (i + 1) % messages.length), messages[index % messages.length]?.ms ?? 1500)
        return () => clearTimeout(timer)
    }, [rotate, messages, index])

    return <LoaderText text={messages[index % messages.length]?.text} />
}
