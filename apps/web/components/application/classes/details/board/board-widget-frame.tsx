"use client"

import React, { useRef } from "react"
import Link from "next/link"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ChevronRight, EyeOff, GripVertical, MoreHorizontal, MoveDiagonal2, type LucideIcon } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import type { WidgetSize } from "@/store/class-board-store"

export const MIN_HEIGHT = 176
export const MAX_HEIGHT = 640

const SIZE_PRESETS: { label: string; span: number }[] = [
    { label: "Pequeño (1 columna)", span: 1 },
    { label: "Mediano (2 columnas)", span: 2 },
    { label: "Grande (3 columnas)", span: 3 },
    { label: "Ancho completo", span: 4 },
]

interface BoardWidgetFrameProps {
    id: string
    title: string
    icon: LucideIcon
    href?: string
    soon?: boolean
    span: number
    height?: number
    /** Columnas visibles ahora mismo (1 a 4) y ancho aproximado de una columna, para el redimensionado. */
    cols: number
    gridWidth: number
    onResize: (size: WidgetSize) => void
    onHide: () => void
    children: React.ReactNode
}

/** Marco de cada widget: arrastrable, redimensionable y con opciones al pasar el cursor. */
export function BoardWidgetFrame({
    id, title, icon: Icon, href, soon, span, height, cols, gridWidth, onResize, onHide, children,
}: BoardWidgetFrameProps) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
    const frameRef = useRef<HTMLElement | null>(null)
    const effectiveSpan = Math.min(span, cols)

    function startResize(e: React.PointerEvent<HTMLButtonElement>) {
        e.preventDefault()
        e.stopPropagation()
        const startX = e.clientX
        const startY = e.clientY
        const startSpan = effectiveSpan
        const startHeight = frameRef.current?.getBoundingClientRect().height ?? height ?? MIN_HEIGHT
        const colWidth = gridWidth / cols
        const target = e.currentTarget
        target.setPointerCapture(e.pointerId)

        const move = (ev: PointerEvent) => {
            const nextSpan = Math.max(1, Math.min(cols, Math.round(startSpan + (ev.clientX - startX) / colWidth)))
            const nextHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, Math.round(startHeight + (ev.clientY - startY))))
            onResize({ span: nextSpan, height: nextHeight })
        }
        const up = () => {
            target.removeEventListener("pointermove", move)
            target.removeEventListener("pointerup", up)
        }
        target.addEventListener("pointermove", move)
        target.addEventListener("pointerup", up)
    }

    return (
        <section
            ref={(el) => {
                frameRef.current = el
                setNodeRef(el)
            }}
            style={{
                transform: CSS.Translate.toString(transform),
                transition,
                gridColumn: `span ${effectiveSpan} / span ${effectiveSpan}`,
                height: height ? `${height}px` : undefined,
            }}
            className={cn(
                "group/widget relative flex min-h-44 flex-col rounded-lg border border-border bg-card",
                isDragging && "z-20 opacity-80 shadow-lg ring-2 ring-primary/40"
            )}
        >
            <header className="flex items-center gap-1 px-2 pt-3 pl-4">
                <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <h3 className="min-w-0 flex-1 truncate pl-1 text-sm font-medium text-foreground">{title}</h3>
                {soon && <Badge variant="secondary">Próximamente</Badge>}
                {!soon && href && (
                    <Link
                        href={href}
                        className="inline-flex items-center gap-0.5 rounded-md px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Ver todo
                        <ChevronRight className="size-4" />
                    </Link>
                )}

                {/* Controles: aparecen al pasar el cursor o al enfocar con teclado */}
                <div className="flex items-center opacity-0 transition-opacity group-focus-within/widget:opacity-100 group-hover/widget:opacity-100">
                    <Button
                        ref={setActivatorNodeRef}
                        type="button"
                        variant="ghost"
                        className="size-8 cursor-grab p-0 text-muted-foreground active:cursor-grabbing"
                        title="Arrastra para mover este widget"
                        aria-label={`Mover ${title}`}
                        {...attributes}
                        {...listeners}
                    >
                        <GripVertical className="size-4" />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                className="size-8 p-0 text-muted-foreground"
                                title="Opciones del widget"
                                aria-label={`Opciones de ${title}`}
                            >
                                <MoreHorizontal className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Tamaño</DropdownMenuLabel>
                            {SIZE_PRESETS.map((p) => (
                                <DropdownMenuItem key={p.span} onSelect={() => onResize({ span: p.span })}>
                                    {p.label}
                                </DropdownMenuItem>
                            ))}
                            <DropdownMenuItem onSelect={() => onResize({ height: undefined })}>
                                Alto automático
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onSelect={onHide}>
                                <EyeOff className="size-4" />
                                Quitar del inicio
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-4">{children}</div>

            {/* Asa para ajustar ancho y alto */}
            <button
                type="button"
                onPointerDown={startResize}
                title="Arrastra para cambiar el tamaño"
                aria-label={`Cambiar el tamaño de ${title}`}
                className="absolute right-1 bottom-1 flex size-6 cursor-nwse-resize touch-none items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-focus-within/widget:opacity-100 group-hover/widget:opacity-100 hover:bg-muted"
            >
                <MoveDiagonal2 className="size-3.5 rotate-90" />
            </button>
        </section>
    )
}
