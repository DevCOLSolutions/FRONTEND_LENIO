"use client"

import { memo, useEffect, useRef, useState, type RefObject } from "react"
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, ChevronDown, Italic, Settings2, Square, Trash2, Type, Underline, type LucideIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { encontrarNodo } from "@/lib/builderTemplate/template-tree"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateNodeBorder, TextAlign } from "@/types/builderTemplate/node/template-style"
import { DOCUMENT_FONTS, injectGoogleFont } from "../inspector/document-setup-inspector"

/** Bloques a los que aplican la tipografía, el color y la alineación. */
const STYLABLE = new Set<TemplateNode["type"]>(["text", "input", "textarea", "checkbox", "date", "signature", "table", "codigoNumeracion", "choice", "trueFalse", "cloze", "notasPeriodo"])
const SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 40]

type BorderSide = "borderTop" | "borderRight" | "borderBottom" | "borderLeft"
const GEAR = 32
/** Escala mínima del menú cuando el documento está muy alejado. */
const MIN_SCALE = 0.75
/** Ancho aproximado del menú abierto, para decidir hacia qué lado crece. */
const MENU_WIDTH = 680
/** Relleno + borde de la píldora que envuelve al botón: el icono no se mueve al expandirse. */
const PILL_INSET = 5
const PILL_COLLAPSED = GEAR + PILL_INSET * 2
const PILL_OPEN_HEIGHT = 40 + PILL_INSET * 2
const GAP = 6

const BORDER_SIDES: { side: BorderSide; label: string }[] = [
    { side: "borderTop", label: "Arriba" },
    { side: "borderBottom", label: "Abajo" },
    { side: "borderLeft", label: "Izquierda" },
    { side: "borderRight", label: "Derecha" },
]

const ALIGNMENTS: { value: TextAlign; label: string; icon: LucideIcon }[] = [
    { value: "left", label: "Izquierda", icon: AlignLeft },
    { value: "center", label: "Centro", icon: AlignCenter },
    { value: "right", label: "Derecha", icon: AlignRight },
    { value: "justify", label: "Justificado", icon: AlignJustify },
]

interface BlockQuickBarProps {
    /** Contenedor con scroll del lienzo: la barra se mantiene dentro de él. */
    scrollRef: RefObject<HTMLDivElement | null>
}

/**
 * Botón de ajustes en la esquina del bloque seleccionado; al pulsarlo se expande a lo ancho, hacia el lado con más
 * espacio, y muestra lo más usado (fuente, tamaño, color, estilo, bordes y alineación) para no ir al panel de propiedades. Vive fuera del lienzo escalado, así
 * que conserva su tamaño con cualquier zoom. El único contorno es el del propio bloque.
 */
function BlockQuickBar({ scrollRef }: BlockQuickBarProps) {
    const selectedId = useTemplateBuilderStore((s) => s.selectedNodeId)
    const node = useTemplateBuilderStore((s) => (s.selectedNodeId && s.root ? encontrarNodo(s.root, s.selectedNodeId) : null))
    const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)
    const documentFont = useTemplateBuilderStore((s) => s.canvas.page.fontFamily ?? "Inter")
    const barRef = useRef<HTMLDivElement>(null)
    const pillRef = useRef<HTMLDivElement>(null)
    // El panel se abre para un bloque concreto: al seleccionar otro se cierra solo.
    const [openFor, setOpenFor] = useState<string | null>(null)
    const open = openFor !== null && openFor === selectedId
    const eliminarNodoSeleccionado = useTemplateBuilderStore((s) => s.eliminarNodoSeleccionado)
    const visible = node !== null && node.type !== "section"
    const stylable = node !== null && STYLABLE.has(node.type)

    // La posición se escribe directo en el DOM: seguir el scroll no debe volver a dibujar la barra.
    useEffect(() => {
        const bar = barRef.current
        const scroller = scrollRef.current
        if (!visible || !bar || !scroller || !selectedId) return

        let frame = 0
        const place = () => {
            frame = 0
            const leaf = document.querySelector<HTMLElement>(`[data-leaf-id="${selectedId}"]`)
            if (!leaf || document.body.dataset.flowDragging) {
                bar.style.visibility = "hidden"
                return
            }
            const box = leaf.getBoundingClientRect()
            const area = scroller.getBoundingClientRect()
            const outside = box.bottom < area.top || box.top > area.bottom
            // El botón va justo sobre la esquina superior izquierda del bloque; si no hay sitio arriba, entra en la esquina.
            const roomAbove = box.top - GEAR - GAP >= area.top + 4
            const top = roomAbove ? box.top - GEAR - GAP : box.top + GAP
            // El botón va siempre en la esquina superior izquierda.
            const left = Math.max(area.left + 4, Math.min(box.left + (roomAbove ? 0 : GAP), area.right - GEAR - 4))
            bar.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
            const pill = pillRef.current
            if (pill) {
                // Crece hacia la derecha; solo si ahí no cabe el menú y a la izquierda hay más sitio, crece hacia la izquierda.
                if (!open) bar.dataset.dir = window.innerWidth - left < MENU_WIDTH && left > window.innerWidth - left ? "left" : "right"
                const toLeft = bar.dataset.dir === "left"
                // El menú sigue la escala del documento (con un mínimo para que siga siendo legible) y crece desde el botón.
                const zoom = parseFloat(getComputedStyle(document.querySelector("[data-flow-canvas]") ?? document.body).getPropertyValue("--flow-zoom")) || 1
                const scale = Math.min(1, Math.max(MIN_SCALE, zoom * 1.15))
                pill.style.transformOrigin = toLeft ? "right center" : "left center"
                pill.style.transform = `translateY(-50%) scale(${scale})`
                pill.style.left = toLeft ? "auto" : `-${PILL_INSET}px`
                pill.style.right = toLeft ? `-${PILL_INSET}px` : "auto"
                if (open) {
                    // El panel flota por encima de todo, así que puede crecer hasta el borde de la ventana.
                    const room = toLeft ? left + GEAR - 8 : window.innerWidth - left - 8
                    pill.style.width = `${Math.min(pill.scrollWidth, room / scale + PILL_INSET)}px`
                }
            }
            bar.style.visibility = outside ? "hidden" : "visible"
        }
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(place)
        }

        place()
        scroller.addEventListener("scroll", schedule, { passive: true })
        window.addEventListener("resize", schedule)
        window.addEventListener("flow-drag-change", schedule)
        // Mover o redimensionar el bloque cambia el documento sin tocar el scroll: se vuelve a colocar con cada cambio.
        const unsubscribe = useTemplateBuilderStore.subscribe(schedule)
        const observer = new ResizeObserver(schedule)
        const target = document.querySelector("[data-flow-canvas]")
        if (target) observer.observe(target)
        return () => {
            if (frame) cancelAnimationFrame(frame)
            scroller.removeEventListener("scroll", schedule)
            window.removeEventListener("resize", schedule)
            window.removeEventListener("flow-drag-change", schedule)
            unsubscribe()
            observer.disconnect()
        }
    }, [visible, selectedId, scrollRef, node, open])

    // Al abrir, la píldora anima su ancho desde el botón hasta el contenido; al cerrar vuelve a ser solo el botón.
    useEffect(() => {
        const pill = pillRef.current
        if (!pill) return
        if (!open) {
            pill.style.width = `${PILL_COLLAPSED}px`
            pill.style.height = `${PILL_COLLAPSED}px`
            return
        }
        const raf = requestAnimationFrame(() => {
            pill.style.width = `${pill.scrollWidth}px`
            pill.style.height = `${PILL_OPEN_HEIGHT}px`
        })
        return () => cancelAnimationFrame(raf)
    }, [open, selectedId])

    if (!node || !visible) return null

    const style = node.style
    const props = node.props as Record<string, unknown>
    const align = (style.align ?? (props.align as TextAlign | undefined) ?? "left") as TextAlign
    // El icono del botón de estilo muestra el que está activo (el primero si hay varios).
    const StyleIcon = style.bold ? Bold : style.italic ? Italic : style.underline ? Underline : Type
    const borderOf = (side: BorderSide) => style[side]
    const activeBorder = BORDER_SIDES.map(({ side }) => borderOf(side)).find((b) => b && b.width > 0)
    // Los lados nuevos usan el grosor, color y trazo del que ya existe, para que el borde se vea parejo.
    const makeBorder = (): TemplateNodeBorder => ({ width: activeBorder?.width ?? 1, color: activeBorder?.color ?? "#000000", style: activeBorder?.style ?? "solid" })
    const setAllBorders = (on: boolean) => {
        const border = on ? makeBorder() : undefined
        set({ borderTop: border, borderRight: border, borderBottom: border, borderLeft: border })
    }
    const AlignIcon = (ALIGNMENTS.find((a) => a.value === align) ?? ALIGNMENTS[0]!).icon
    const set = (patch: Record<string, unknown>) => actualizarStyleNodo(node.id, patch)
    // Los botones no deben quitarle el foco al texto que se está escribiendo.
    const keepFocus = (e: React.MouseEvent) => e.preventDefault()

    return (
        <div
            ref={barRef}
            style={{ position: "fixed", top: 0, left: 0, width: GEAR, height: GEAR, zIndex: 40, visibility: "hidden" }}
            className="group/bar"
            onClick={(e) => e.stopPropagation()}
        >
            <div
                ref={pillRef}
                style={{ width: PILL_COLLAPSED, height: PILL_COLLAPSED, padding: PILL_INSET - 1 }}
                className="absolute top-1/2 flex items-center gap-2 overflow-hidden rounded-xl border border-primary bg-primary shadow-sm transition-[width,height,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] data-[open=true]:border-border data-[open=true]:bg-background data-[open=true]:shadow-md"
                data-open={open}
            >
                <button
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => setOpenFor(open ? null : selectedId)}
                    aria-label="Ajustes del bloque"
                    aria-expanded={open}
                    title="Ajustes del bloque"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 group-data-[dir=left]/bar:order-last"
                >
                    <Settings2 className="size-4" />
                </button>
                {open && (
                <div className="flex shrink-0 animate-in fade-in slide-in-from-left-2 items-center gap-2 duration-500 ease-out fill-mode-both delay-100 group-data-[dir=left]/bar:slide-in-from-right-2">
            {stylable && (
                <>
            <Select value={String(style.fontSize ?? 12)} onValueChange={(value) => set({ fontSize: Number(value) })}>
                <SelectTrigger className="w-24" aria-label="Tamaño de letra">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {(SIZES.includes(style.fontSize ?? 12) ? SIZES : [...SIZES, style.fontSize ?? 12].sort((a, b) => a - b)).map((size) => (
                        <SelectItem key={size} value={String(size)}>
                            {size} pt
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <label
                title="Color del texto"
                className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-muted"
            >
                <span className="size-5 rounded-full border border-border" style={{ backgroundColor: style.color ?? "#000000" }} />
                <input
                    type="color"
                    value={style.color ?? "#000000"}
                    onChange={(e) => set({ color: e.target.value })}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label="Color del texto"
                />
            </label>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        onMouseDown={keepFocus}
                        aria-label="Estilo del texto"
                        title="Estilo del texto"
                        className="flex h-10 items-center gap-1.5 rounded-lg border border-input px-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        <StyleIcon className="size-4" />
                        <ChevronDown className="size-4 text-muted-foreground" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuCheckboxItem checked={Boolean(style.bold)} onCheckedChange={(on) => set({ bold: on })}>
                        <Bold /> Negrita
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem checked={Boolean(style.italic)} onCheckedChange={(on) => set({ italic: on })}>
                        <Italic /> Cursiva
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem checked={Boolean(style.underline)} onCheckedChange={(on) => set({ underline: on })}>
                        <Underline /> Subrayado
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        aria-label="Bordes"
                        title="Bordes"
                        className="flex h-10 items-center gap-1.5 rounded-lg border border-input px-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        <Square className="size-4" />
                        <ChevronDown className="size-4 text-muted-foreground" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuItem onSelect={() => setAllBorders(true)}>Todos los bordes</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setAllBorders(false)}>Sin bordes</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {BORDER_SIDES.map(({ side, label }) => (
                        <DropdownMenuCheckboxItem
                            key={side}
                            checked={Boolean(borderOf(side)?.width)}
                            onCheckedChange={(on) => set({ [side]: on ? makeBorder() : undefined })}
                        >
                            {label}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            <Select value={align} onValueChange={(value) => set({ align: value })}>
                <SelectTrigger className="w-[4.5rem]" aria-label="Alineación" title="Alineación">
                    <SelectValue>
                        <AlignIcon className="size-4" />
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {ALIGNMENTS.map(({ value, label, icon: Icon }) => (
                        <SelectItem key={value} value={value}>
                            <Icon className="size-4" /> {label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select
                value={style.fontFamily ?? documentFont}
                onValueChange={(value) => {
                    injectGoogleFont(value)
                    // Elegir la fuente del documento equivale a heredarla: así si el documento cambia de fuente, el bloque la sigue.
                    set({ fontFamily: value === documentFont ? undefined : value })
                }}
            >
                <SelectTrigger className="w-44" aria-label="Fuente" title="Fuente">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {DOCUMENT_FONTS.map((font) => (
                        <SelectItem key={font.value} value={font.value}>
                            {font.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
                </>
            )}

            <button
                type="button"
                onClick={eliminarNodoSeleccionado}
                aria-label="Eliminar bloque"
                title="Eliminar bloque (Supr)"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-input text-destructive outline-none hover:bg-destructive/10 focus-visible:ring-3 focus-visible:ring-destructive/30"
            >
                <Trash2 className="size-4" />
            </button>
                </div>
                )}
            </div>
        </div>
    )
}

export default memo(BlockQuickBar)
