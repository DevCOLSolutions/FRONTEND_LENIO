"use client"
import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"

import React, { useRef, useEffect, useCallback, useState, useContext } from "react"
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Code, RemoveFormatting, AlignLeft, AlignCenter, AlignRight } from "lucide-react"
import { TextNode } from "@/types/builderTemplate/template-node"
import { PreviewContext } from "../preview-context"
import { useFill, resolveVariables } from "../fill-context"
import { useLeafEditing } from "../../flow/leaf-edit-context"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"

interface TextRendererProps {
    node: TextNode
}

interface ToolbarPos { top: number; left: number }

function FloatingToolbar({ pos, onCmd }: { pos: ToolbarPos; onCmd: (c: string, v?: string) => void }) {
    const [active, setActive] = useState({ bold: false, italic: false, underline: false, strike: false })
    useEffect(() => {
        try {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- refleja el estado de selección del editor en la toolbar flotante
            setActive({
                bold: document.queryCommandState("bold"),
                italic: document.queryCommandState("italic"),
                underline: document.queryCommandState("underline"),
                strike: document.queryCommandState("strikeThrough"),
            })
        } catch { /* noop */ }
    }, [pos])

    const btn = (cmd: string, Icon: React.ElementType, title: string, isActive?: boolean, val?: string) => (
        <button key={cmd + (val ?? "")} type="button" title={title}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onCmd(cmd, val) }}
            className={["flex items-center justify-center w-6 h-6 rounded transition-colors", isActive ? "bg-slate-700 text-white" : "text-slate-200 hover:bg-slate-600 hover:text-white"].join(" ")}
        ><Icon className="size-3" /></button>
    )
    const divider = (k: string) => <div key={k} className="w-px h-4 bg-slate-600 mx-0.5 self-center" />

    return (
        <div
            style={{ position: "fixed", top: pos.top, left: pos.left, transform: "translateX(-50%)", zIndex: 99999, pointerEvents: "auto" }}
            className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-slate-800 shadow-2xl border border-slate-700/50 select-none"
            onMouseDown={(e) => e.preventDefault()}
        >
            {btn("bold", Bold, "Negrita", active.bold)}
            {btn("italic", Italic, "Cursiva", active.italic)}
            {btn("underline", Underline, "Subrayado", active.underline)}
            {btn("strikeThrough", Strikethrough, "Tachado", active.strike)}
            {divider("d1")}
            {btn("insertUnorderedList", List, "Lista con vinetas")}
            {btn("insertOrderedList", ListOrdered, "Lista numerada")}
            {divider("d2")}
            {btn("formatBlock", Code, "Codigo", false, "pre")}
            {btn("removeFormat", RemoveFormatting, "Quitar formato")}
            {divider("d3")}
            {btn("justifyLeft", AlignLeft, "Izquierda")}
            {btn("justifyCenter", AlignCenter, "Centrar")}
            {btn("justifyRight", AlignRight, "Derecha")}
        </div>
    )
}

export default function TextRenderer({ node }: TextRendererProps) {
    const isPreview = useContext(PreviewContext)
    const fill = useFill()
    const actualizarPropsNodo = useTemplateBuilderStore((s) => s.actualizarPropsNodo)
    const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)

    const editorRef = useRef<HTMLDivElement>(null)
    const lastHtmlRef = useRef<string>(node.props.value)
    const [toolbar, setToolbar] = useState<ToolbarPos | null>(null)

    const { editing, stop } = useLeafEditing()
    const isEditable = !isPreview && editing

    const verticalAlignMap = { top: "flex-start", middle: "center", bottom: "flex-end" } as const
    const vertical = node.style.verticalAlign ?? node.props.verticalAlign ?? "top"
    const align = node.style.align ?? node.props.align ?? "left"
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const fontFamily = node.style.fontFamily ? `'${node.style.fontFamily}', sans-serif` : "inherit"

    // La caja alinea en vertical y el texto va dentro: si la caja fuera el propio texto, cada parte en negrita saltaría de línea.
    const boxStyle: React.CSSProperties = {
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: verticalAlignMap[vertical],
    }

    const baseStyle: React.CSSProperties = {
        margin: 0,
        padding: "2px",
        fontSize: fontSizeCss(fontSize),
        fontFamily,
        fontWeight: node.style.bold ? 700 : undefined,
        fontStyle: node.style.italic ? "italic" : undefined,
        textDecoration: node.style.underline ? "underline" : undefined,
        color: node.style.color,
        textAlign: align,
        width: "100%",
        outline: "none",
        cursor: isEditable ? "text" : "default",
        overflowWrap: "break-word",
        wordBreak: "break-word",
    }

    const richClasses = "[&_b]:font-bold [&_strong]:font-bold [&_i]:italic [&_em]:italic [&_u]:underline [&_s]:line-through [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4 [&_li]:my-0.5 [&_pre]:font-mono [&_pre]:text-[0.85em] [&_pre]:bg-slate-50 [&_pre]:px-1 [&_pre]:rounded"

    useEffect(() => {
        const el = editorRef.current
        if (!el || document.activeElement === el) return
        if (el.innerHTML !== node.props.value) {
            el.innerHTML = node.props.value || ""
            lastHtmlRef.current = node.props.value || ""
        }
    }, [node.props.value, isEditable])

    // Al entrar en modo escritura el cursor queda al final del texto.
    useEffect(() => {
        const el = editorRef.current
        if (!el || !isEditable) return
        el.focus()
        const range = document.createRange()
        range.selectNodeContents(el)
        range.collapse(false)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
    }, [isEditable])

    const handleInput = useCallback(() => {
        const el = editorRef.current
        if (!el) return
        const html = el.innerHTML
        if (html !== lastHtmlRef.current) {
            lastHtmlRef.current = html
            actualizarPropsNodo(node.id, { value: html })
        }
    }, [actualizarPropsNodo, node.id])

    const handleSelectionChange = useCallback(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) { setToolbar(null); return }
        const el = editorRef.current
        if (!el) return
        const range = sel.getRangeAt(0)
        if (!el.contains(range.commonAncestorContainer)) { setToolbar(null); return }
        const rect = range.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) { setToolbar(null); return }

        const TOOLBAR_HEIGHT = 40
        const TOOLBAR_WIDTH = 260
        const GAP = 6
        const vw = window.innerWidth
        const vh = window.innerHeight

        // Prefer above, fall back to below if not enough space
        let top = rect.top - TOOLBAR_HEIGHT - GAP
        if (top < 4) top = rect.bottom + GAP
        // Clamp so toolbar never goes below viewport
        if (top + TOOLBAR_HEIGHT > vh - 4) top = vh - TOOLBAR_HEIGHT - 4

        // Center horizontally on selection, clamp to viewport
        let left = rect.left + rect.width / 2
        left = Math.max(TOOLBAR_WIDTH / 2 + 4, Math.min(vw - TOOLBAR_WIDTH / 2 - 4, left))

        setToolbar({ top, left })
    }, [])

    useEffect(() => {
        if (!isEditable) return
        document.addEventListener("selectionchange", handleSelectionChange)
        return () => document.removeEventListener("selectionchange", handleSelectionChange)
    }, [isEditable, handleSelectionChange])

    useEffect(() => {
        const handle = (e: MouseEvent) => {
            if (!editorRef.current?.contains(e.target as Node)) setToolbar(null)
        }
        document.addEventListener("mousedown", handle)
        return () => document.removeEventListener("mousedown", handle)
    }, [])

    const execCmd = useCallback((cmd: string, val?: string) => {
        editorRef.current?.focus()
        try {
            if (val !== undefined) {
                document.execCommand(cmd, false, val)
            } else {
                document.execCommand(cmd, false)
            }
        } catch { /* noop */ }
        setTimeout(() => { handleInput(); handleSelectionChange() }, 0)
    }, [handleInput, handleSelectionChange])

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        seleccionarNodo(node.id)
        editorRef.current?.focus()
    }

    // CRITICAL: stop pointer events from bubbling to dnd-kit
    // Without this, any mousedown/pointerdown inside the editor would
    // trigger drag behavior and prevent text selection
    const handlePointerDown = (e: React.PointerEvent) => {
        e.stopPropagation()
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        e.stopPropagation()
        if (e.key === "Escape") { setToolbar(null); editorRef.current?.blur() }
    }

    if (!isEditable) {
        const empty = !node.props.value || node.props.value === "<br>"
        // En el lienzo, un texto vacío muestra una pista para que el bloque se vea y se sepa cómo escribir en él.
        if (empty && !isPreview) {
            return (
                <div style={baseStyle} className="min-h-[1.5em]">
                    <span className="text-sm font-normal not-italic text-muted-foreground/60" style={{ fontSize: "0.875rem", fontWeight: 400 }}>Doble clic para escribir…</span>
                </div>
            )
        }
        return (
            <div style={boxStyle}>
                <div style={baseStyle} className={richClasses}
                    dangerouslySetInnerHTML={{ __html: fill ? resolveVariables(node.props.value || "", fill.variables, true) : node.props.value || "" }}
                />
            </div>
        )
    }

    return (
        <div style={boxStyle}>
            {toolbar && <FloatingToolbar pos={toolbar} onCmd={execCmd} />}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onBlur={() => { setToolbar(null); stop() }}
                onKeyDown={handleKeyDown}
                onClick={handleClick}
                onPointerDown={handlePointerDown}
                spellCheck={false}
                style={baseStyle}
                className={[
                    richClasses,
                    "focus:ring-1 focus:ring-primary/40 focus:ring-inset rounded-sm transition-shadow",
                    (!node.props.value || node.props.value === "" || node.props.value === "<br>") ? "empty-text-placeholder" : "",
                ].join(" ")}
                data-placeholder="Haz clic y escribe..."
            />
        </div>
    )
}