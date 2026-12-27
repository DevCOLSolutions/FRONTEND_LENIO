"use client"

import { useEffect, useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

const TOP_GAP = 24

/**
 * Al elegir un proceso de más abajo, su detalle puede quedar fuera de la pantalla. Movemos solo el área que se
 * desplaza en vertical: `scrollIntoView` también corre de lado los contenedores en celular.
 */
function scrollToTop(element: HTMLElement) {
    let area = element.parentElement
    while (area && !/auto|scroll/.test(getComputedStyle(area).overflowY)) area = area.parentElement
    const offset = element.getBoundingClientRect().top - (area?.getBoundingClientRect().top ?? 0) - TOP_GAP
    area?.scrollBy({ top: offset, behavior: "smooth" })
}

/** Árbol a la izquierda y detalle a la derecha. Si no caben (por el panel de IA o en celular), el proceso elegido va primero. */
export function QualitySplit({ tree, selectedId, children }: { tree: React.ReactNode; selectedId?: string; children: React.ReactNode }) {
    const detail = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (selectedId && detail.current) scrollToTop(detail.current)
    }, [selectedId])

    return (
        <div className="@container">
            <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                {tree}
                <div ref={detail} className={cn("min-w-0", selectedId && "order-first @3xl:order-none")}>
                    {children}
                </div>
            </div>
        </div>
    )
}
