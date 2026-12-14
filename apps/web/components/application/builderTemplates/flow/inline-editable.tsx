"use client"

import { useEffect, useRef, type CSSProperties } from "react"

interface InlineEditableProps {
    value: string
    onChange: (value: string) => void
    onDone: () => void
    style?: CSSProperties
}

/** Texto plano que se escribe directamente sobre el bloque. Enter o Escape terminan; hacer clic afuera también. */
export default function InlineEditable({ value, onChange, onDone, style }: InlineEditableProps) {
    const ref = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        el.textContent = value
        el.focus()
        const range = document.createRange()
        range.selectNodeContents(el)
        range.collapse(false)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
        // Solo al entrar: después el contenido lo maneja el propio navegador mientras se escribe.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <span
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            onInput={(e) => onChange(e.currentTarget.textContent ?? "")}
            onBlur={onDone}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === "Enter" || e.key === "Escape") {
                    e.preventDefault()
                    e.currentTarget.blur()
                }
            }}
            className="block min-h-[1em] w-full cursor-text outline-none"
            style={style}
        />
    )
}
