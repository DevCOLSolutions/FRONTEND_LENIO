"use client"

import React, { useRef, useEffect, useCallback, useState } from "react"
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    List,
    ListOrdered,
    Code,
    RemoveFormatting,
    AlignLeft,
    AlignCenter,
    AlignRight,
} from "lucide-react"

interface RichTextEditorProps {
    value: string
    onChange: (html: string) => void
    className?: string
    placeholder?: string
    minRows?: number
}

interface FloatingToolbarPosition {
    top: number
    left: number
}

function FloatingToolbar({
    position,
    onCommand,
}: {
    position: FloatingToolbarPosition
    onCommand: (cmd: string, val?: string) => void
    onClose: () => void
    editorRef: React.RefObject<HTMLDivElement | null>
}) {
    const [active, setActive] = useState({
        bold: false,
        italic: false,
        underline: false,
        strikeThrough: false,
    })

useEffect(() => {
        try {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- refleja el estado de selección del editor en la toolbar flotante
            setActive({
                bold: document.queryCommandState("bold"),
                italic: document.queryCommandState("italic"),
                underline: document.queryCommandState("underline"),
                strikeThrough: document.queryCommandState("strikeThrough"),
            })
        } catch { /* noop */ }
    }, [position])

    const btn = (
        cmd: string,
        Icon: React.ElementType,
        title: string,
        isActive?: boolean,
        val?: string,
    ) => (
        <button
            key={cmd + (val ?? "")}
            type="button"
            title={title}
            onMouseDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onCommand(cmd, val)
            }}
            className={[
                "flex items-center justify-center w-6 h-6 rounded transition-colors",
                isActive
                    ? "bg-slate-700 text-white"
                    : "text-slate-100 hover:bg-slate-600 hover:text-white",
            ].join(" ")}
        >
            <Icon className="size-3" />
        </button>
    )

    const divider = (key: string) => (
        <div key={key} className="w-px h-4 bg-slate-600 mx-0.5 self-center" />
    )

    return (
        <div
            style={{
                position: "fixed",
                top: position.top,
                left: position.left,
                transform: "translateX(-50%)",
                zIndex: 9999,
                pointerEvents: "auto",
            }}
            className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-slate-800 shadow-xl border border-slate-700/50 select-none"
            onMouseDown={(e) => e.preventDefault()}
        >
            {btn("bold", Bold, "Negrita", active.bold)}
            {btn("italic", Italic, "Cursiva", active.italic)}
            {btn("underline", Underline, "Subrayado", active.underline)}
            {btn("strikeThrough", Strikethrough, "Tachado", active.strikeThrough)}
            {divider("d1")}
            {btn("insertUnorderedList", List, "Lista con vinyetas")}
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

export default function RichTextEditor({
    value,
    onChange,
    className = "",
    placeholder = "Escribe el contenido. Selecciona texto para dar formato.",
    minRows = 4,
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null)
    const lastHtmlRef = useRef<string>(value)
    const [toolbar, setToolbar] = useState<FloatingToolbarPosition | null>(null)

    useEffect(() => {
        const el = editorRef.current
        if (!el) return
        if (el.innerHTML !== value && document.activeElement !== el) {
            el.innerHTML = value
            lastHtmlRef.current = value
        }
    }, [value])

    const handleInput = useCallback(() => {
        const el = editorRef.current
        if (!el) return
        const html = el.innerHTML
        if (html !== lastHtmlRef.current) {
            lastHtmlRef.current = html
            onChange(html)
        }
    }, [onChange])

    const handleSelectionChange = useCallback(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
            setToolbar(null)
            return
        }
        const el = editorRef.current
        if (!el) return
        const range = sel.getRangeAt(0)
        if (!el.contains(range.commonAncestorContainer)) {
            setToolbar(null)
            return
        }
        const rect = range.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) {
            setToolbar(null)
            return
        }

        const TOOLBAR_HEIGHT = 40
        const TOOLBAR_WIDTH = 260
        const GAP = 6
        const vw = window.innerWidth
        const vh = window.innerHeight

        let top = rect.top - TOOLBAR_HEIGHT - GAP
        if (top < 4) top = rect.bottom + GAP
        if (top + TOOLBAR_HEIGHT > vh - 4) top = vh - TOOLBAR_HEIGHT - 4

        let left = rect.left + rect.width / 2
        left = Math.max(TOOLBAR_WIDTH / 2 + 4, Math.min(vw - TOOLBAR_WIDTH / 2 - 4, left))

        setToolbar({ top, left })
    }, [])

    useEffect(() => {
        document.addEventListener("selectionchange", handleSelectionChange)
        return () => document.removeEventListener("selectionchange", handleSelectionChange)
    }, [handleSelectionChange])

    const execCmd = useCallback((cmd: string, val?: string) => {
        editorRef.current?.focus()
        try {
            if (val !== undefined) {
                document.execCommand(cmd, false, val)
            } else {
                document.execCommand(cmd, false)
            }
} catch { /* noop */ }
        setTimeout(() => {
            handleInput()
            handleSelectionChange()
        }, 0)
    }, [handleInput, handleSelectionChange])

    const minHeight = `${minRows * 1.75}em`

    return (
        <>
            {toolbar && (
                <FloatingToolbar
                    position={toolbar}
                    onCommand={execCmd}
                    onClose={() => setToolbar(null)}
                    editorRef={editorRef}
                />
            )}
            <div className="relative">
                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={handleInput}
                    spellCheck={false}
                    data-placeholder={placeholder}
                    style={{ minHeight }}
                    className={[
                        "w-full px-3 py-2 text-sm border border-input rounded-md bg-background",
                        "focus:outline-none focus:ring-2 focus:ring-ring",
                        "leading-relaxed overflow-auto",
                        "[&_b]:font-bold [&_strong]:font-bold",
                        "[&_i]:italic [&_em]:italic",
                        "[&_u]:underline",
                        "[&_s]:line-through [&_del]:line-through",
                        "[&_ul]:list-disc [&_ul]:ml-4 [&_ul]:my-1",
                        "[&_ol]:list-decimal [&_ol]:ml-4 [&_ol]:my-1",
                        "[&_li]:my-0.5",
                        "[&_pre]:font-mono [&_pre]:text-xs [&_pre]:bg-slate-100 [&_pre]:px-1 [&_pre]:rounded",
                        "empty:before:content-[attr(data-placeholder)]",
                        "empty:before:text-muted-foreground/50",
                        "empty:before:pointer-events-none",
                        className,
                    ].join(" ")}
                />
            </div>
        </>
    )
}
