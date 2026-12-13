"use client"

import React, { useState, useEffect } from "react"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import {
  TemplateNodeBorder,
  TemplateNodeStyle,
  TextAlign,
  VerticalAlign,
} from "@/types/builderTemplate/node/template-style"
import { DOCUMENT_FONTS } from "../document-setup-inspector"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  Bold,
  Italic,
  Underline,
} from "lucide-react"

interface BlockStyleInspectorProps {
  node: TemplateNode
  onUpdateStyle: (style: Partial<TemplateNodeStyle>) => void
  onUpdateProps?: (props: Record<string, unknown>) => void
}

type BorderSide = "borderTop" | "borderRight" | "borderBottom" | "borderLeft"

const FONT_SIZE_PRESETS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32]
const BORDER_WIDTHS = [1, 2, 3, 4]
const BORDER_STYLES: Array<"solid" | "dashed" | "dotted"> = ["solid", "dashed", "dotted"]

const COLOR_PRESETS = [
  { label: "Negro", hex: "#000000" },
  { label: "Slate", hex: "#475569" },
  { label: "Gris", hex: "#94a3b8" },
  { label: "Azul", hex: "#2563eb" },
  { label: "Rojo", hex: "#dc2626" },
  { label: "Verde", hex: "#16a34a" },
]

export default function BlockStyleInspector({
  node,
  onUpdateStyle,
  onUpdateProps,
}: BlockStyleInspectorProps) {
  const style = node.style || {}
  const props = (node.props as Record<string, unknown>) || {}

  // Current values (combining style and props)
  const currentAlign: TextAlign = (style.align || props.align || "left") as TextAlign
  const currentVerticalAlign: VerticalAlign = (style.verticalAlign ||
    props.verticalAlign ||
    "top") as VerticalAlign
  const currentFontSize = style.fontSize || 12
  const isBold = Boolean(style.bold)
  const isItalic = Boolean(style.italic)
  const isUnderline = Boolean(style.underline)

  // Border configuration state
  const [activeBorderWidth, setActiveBorderWidth] = useState<number>(
    style.borderTop?.width ||
      style.borderRight?.width ||
      style.borderBottom?.width ||
      style.borderLeft?.width ||
      1
  )
  const [activeBorderStyle, setActiveBorderStyle] = useState<"solid" | "dashed" | "dotted">(
    style.borderTop?.style || "solid"
  )
  const [activeBorderColor, setActiveBorderColor] = useState<string>(
    style.borderTop?.color || "#000000"
  )

  // Inject Google Font for block-level font on mount / change
  const blockFont = style.fontFamily
  useEffect(() => {
    if (!blockFont) return
    const found = DOCUMENT_FONTS.find(f => f.value === blockFont)
    if (found && found.google && blockFont !== "Inter") {
      const id = `gfont-${blockFont.replace(/\s+/g, "-").toLowerCase()}`
      if (!document.getElementById(id)) {
        const link = document.createElement("link")
        link.id = id
        link.rel = "stylesheet"
        link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(blockFont)}:wght@400;500;600;700&display=swap`
        document.head.appendChild(link)
      }
    }
  }, [blockFont])

  const makeBorder = (width = activeBorderWidth): TemplateNodeBorder => ({
    width,
    style: activeBorderStyle,
    color: activeBorderColor,
  })

  // Handlers for alignment
  const handleAlignChange = (align: TextAlign) => {
    onUpdateStyle({ align })
    if (onUpdateProps && "align" in props) {
      onUpdateProps({ align })
    }
  }

  const handleVerticalAlignChange = (verticalAlign: VerticalAlign) => {
    onUpdateStyle({ verticalAlign })
    if (onUpdateProps && "verticalAlign" in props) {
      onUpdateProps({ verticalAlign })
    }
  }

  // Border toggle handlers
  const hasSide = (side: BorderSide) => Boolean(style[side] && (style[side]?.width ?? 0) > 0)

  const toggleSide = (side: BorderSide) => {
    const isCurrentlyActive = hasSide(side)
    onUpdateStyle({
      [side]: isCurrentlyActive ? undefined : makeBorder(),
    })
  }

  const applyAllBorders = () => {
    const border = makeBorder()
    onUpdateStyle({
      borderTop: border,
      borderRight: border,
      borderBottom: border,
      borderLeft: border,
    })
  }

  const removeAllBorders = () => {
    onUpdateStyle({
      borderTop: undefined,
      borderRight: undefined,
      borderBottom: undefined,
      borderLeft: undefined,
    })
  }

  const handleWidthChange = (width: number) => {
    setActiveBorderWidth(width)
    const update: Partial<TemplateNodeStyle> = {}
    const sides: BorderSide[] = ["borderTop", "borderRight", "borderBottom", "borderLeft"]
    let hasAny = false
    sides.forEach((side) => {
      if (hasSide(side)) {
        update[side] = { ...style[side]!, width }
        hasAny = true
      }
    })
    if (hasAny) {
      onUpdateStyle(update)
    }
  }

  const handleStyleChange = (borderStyle: "solid" | "dashed" | "dotted") => {
    setActiveBorderStyle(borderStyle)
    const update: Partial<TemplateNodeStyle> = {}
    const sides: BorderSide[] = ["borderTop", "borderRight", "borderBottom", "borderLeft"]
    let hasAny = false
    sides.forEach((side) => {
      if (hasSide(side)) {
        update[side] = { ...style[side]!, style: borderStyle }
        hasAny = true
      }
    })
    if (hasAny) {
      onUpdateStyle(update)
    }
  }

  const handleColorChange = (color: string) => {
    setActiveBorderColor(color)
    const update: Partial<TemplateNodeStyle> = {}
    const sides: BorderSide[] = ["borderTop", "borderRight", "borderBottom", "borderLeft"]
    let hasAny = false
    sides.forEach((side) => {
      if (hasSide(side)) {
        update[side] = { ...style[side]!, color }
        hasAny = true
      }
    })
    if (hasAny) {
      onUpdateStyle(update)
    }
  }

  return (
    <div className="flex flex-col gap-4 text-xs">
      {/* 1. SECCIÓN: ALINEACIÓN COMPLETA (Horizontal y Vertical) */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
          Alineación de Contenido
        </p>

        {/* Horizontal */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Horizontal</span>
          <div className="flex gap-0.5 border rounded-md p-0.5 bg-muted/20">
            <Button
              type="button"
              variant={currentAlign === "left" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Alinear a la izquierda"
              onClick={() => handleAlignChange("left")}
            >
              <AlignLeft className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={currentAlign === "center" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Centrar horizontalmente"
              onClick={() => handleAlignChange("center")}
            >
              <AlignCenter className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={currentAlign === "right" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Alinear a la derecha"
              onClick={() => handleAlignChange("right")}
            >
              <AlignRight className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={currentAlign === "justify" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Justificar"
              onClick={() => handleAlignChange("justify")}
            >
              <AlignJustify className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Vertical */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Vertical</span>
          <div className="flex gap-0.5 border rounded-md p-0.5 bg-muted/20">
            <Button
              type="button"
              variant={currentVerticalAlign === "top" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Alinear arriba"
              onClick={() => handleVerticalAlignChange("top")}
            >
              <AlignVerticalJustifyStart className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={currentVerticalAlign === "middle" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Centrar al medio / vertical"
              onClick={() => handleVerticalAlignChange("middle")}
            >
              <AlignVerticalJustifyCenter className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={currentVerticalAlign === "bottom" ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Alinear abajo"
              onClick={() => handleVerticalAlignChange("bottom")}
            >
              <AlignVerticalJustifyEnd className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <hr />

      {/* 2. SECCIÓN: TIPOGRAFÍA Y FORMATO */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
          Tipografía y Formato
        </p>

        {/* Fuente del bloque */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px]">Fuente</span>
          <select
            value={style.fontFamily || ""}
            onChange={(e) => {
              const val = e.target.value || undefined
              if (val) {
                const found = DOCUMENT_FONTS.find(f => f.value === val)
                if (found && found.google && val !== "Inter") {
                  const id = `gfont-${val.replace(/\s+/g, "-").toLowerCase()}`
                  if (!document.getElementById(id)) {
                    const link = document.createElement("link")
                    link.id = id; link.rel = "stylesheet"
                    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(val)}:wght@400;500;600;700&display=swap`
                    document.head.appendChild(link)
                  }
                }
              }
              onUpdateStyle({ fontFamily: val })
            }}
            className="h-7 text-xs border rounded px-1.5 bg-background max-w-[140px]"
            style={{ fontFamily: style.fontFamily ? `'${style.fontFamily}', sans-serif` : undefined }}
          >
            <option value="">— heredar del documento —</option>
            {["sans", "serif", "mono"].map(cat => (
              <optgroup key={cat} label={cat === "sans" ? "Sin serif" : cat === "serif" ? "Serif" : "Monoespaciada"}>
                {DOCUMENT_FONTS.filter(f => f.category === cat).map(f => (
                  <option key={f.value} value={f.value} style={{ fontFamily: `'${f.value}', sans-serif` }}>
                    {f.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Tamanyo de fuente */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px]">Tamaño letra</span>
          <div className="flex items-center gap-1">
            <select
              value={currentFontSize}
              onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
              className="h-7 text-xs border rounded px-1.5 bg-background font-mono"
            >
              {FONT_SIZE_PRESETS.map((pt) => (
                <option key={pt} value={pt}>
                  {pt} pt
                </option>
              ))}
            </select>
            <Input
              type="number"
              min={6}
              max={72}
              value={currentFontSize}
              onChange={(e) => {
                const val = Number(e.target.value)
                if (val > 0) onUpdateStyle({ fontSize: val })
              }}
              className="w-14 font-mono"
            />
          </div>
        </div>

        {/* Formato: Bold, Italic, Underline */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Estilo</span>
          <div className="flex gap-0.5 border rounded-md p-0.5 bg-muted/20">
            <Button
              type="button"
              variant={isBold ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Negrita"
              onClick={() => onUpdateStyle({ bold: !isBold })}
            >
              <Bold className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={isItalic ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Cursiva"
              onClick={() => onUpdateStyle({ italic: !isItalic })}
            >
              <Italic className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant={isUnderline ? "secondary" : "ghost"}
              size="icon"
              className="size-7"
              title="Subrayado"
              onClick={() => onUpdateStyle({ underline: !isUnderline })}
            >
              <Underline className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Color de texto y color de fondo */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-muted-foreground text-[11px]">Color texto</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={style.color || "#000000"}
              onChange={(e) => onUpdateStyle({ color: e.target.value })}
              className="size-6 rounded border cursor-pointer p-0 bg-transparent"
              title="Elegir color de texto"
            />
            <span className="text-[10px] font-mono text-slate-500">
              {style.color || "#000000"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Fondo bloque</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={style.backgroundColor || "#ffffff"}
              onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
              className="size-6 rounded border cursor-pointer p-0 bg-transparent"
              title="Elegir color de fondo del bloque"
            />
            {style.backgroundColor && (
              <button
                type="button"
                onClick={() => onUpdateStyle({ backgroundColor: undefined })}
                className="text-[10px] text-red-500 hover:underline"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      <hr />

      {/* 3. SECCIÓN: BORDES DE TODO EL BLOQUE */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
            Bordes de Todo el Bloque
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={applyAllBorders}
              className="text-[10px] font-medium text-primary hover:underline"
            >
              Todos
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={removeAllBorders}
              className="text-[10px] font-medium text-slate-500 hover:text-red-500"
            >
              Ninguno
            </button>
          </div>
        </div>

        {/* Selector de lados visual */}
        <div className="grid grid-cols-4 gap-1">
          <Button
            type="button"
            variant={hasSide("borderTop") ? "secondary" : "outline"}
            size="sm"
            className="h-7 text-[11px] px-1"
            onClick={() => toggleSide("borderTop")}
          >
            Arriba
          </Button>
          <Button
            type="button"
            variant={hasSide("borderBottom") ? "secondary" : "outline"}
            size="sm"
            className="h-7 text-[11px] px-1"
            onClick={() => toggleSide("borderBottom")}
          >
            Abajo
          </Button>
          <Button
            type="button"
            variant={hasSide("borderLeft") ? "secondary" : "outline"}
            size="sm"
            className="h-7 text-[11px] px-1"
            onClick={() => toggleSide("borderLeft")}
          >
            Izquierda
          </Button>
          <Button
            type="button"
            variant={hasSide("borderRight") ? "secondary" : "outline"}
            size="sm"
            className="h-7 text-[11px] px-1"
            onClick={() => toggleSide("borderRight")}
          >
            Derecha
          </Button>
        </div>

        {/* Grosor de borde */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-muted-foreground text-[11px]">Grosor</span>
          <div className="flex gap-1">
            {BORDER_WIDTHS.map((w) => (
              <Button
                key={w}
                type="button"
                variant={activeBorderWidth === w ? "secondary" : "ghost"}
                size="sm"
                className="h-6 w-7 text-[11px] font-mono px-0"
                onClick={() => handleWidthChange(w)}
              >
                {w}px
              </Button>
            ))}
          </div>
        </div>

        {/* Estilo de borde */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Estilo</span>
          <div className="flex gap-1">
            {BORDER_STYLES.map((st) => (
              <Button
                key={st}
                type="button"
                variant={activeBorderStyle === st ? "secondary" : "ghost"}
                size="sm"
                className="h-6 text-[10px] px-1.5 capitalize"
                onClick={() => handleStyleChange(st)}
              >
                {st === "solid" ? "Sólido" : st === "dashed" ? "Líneas" : "Puntos"}
              </Button>
            ))}
          </div>
        </div>

        {/* Color de borde */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Color borde</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={activeBorderColor}
              onChange={(e) => handleColorChange(e.target.value)}
              className="size-6 rounded border cursor-pointer p-0 bg-transparent"
              title="Elegir color de borde"
            />
            <div className="flex gap-1">
              {COLOR_PRESETS.slice(0, 3).map((cp) => (
                <button
                  key={cp.hex}
                  type="button"
                  onClick={() => handleColorChange(cp.hex)}
                  style={{ backgroundColor: cp.hex }}
                  className="size-4 rounded-full border border-slate-300 hover:scale-125 transition-transform"
                  title={cp.label}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Redondeo de esquinas */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[11px]">Esquinas</span>
          <div className="flex gap-1">
            {[0, 2, 4, 8].map((radius) => (
              <Button
                key={radius}
                type="button"
                variant={(style.borderRadius || 0) === radius ? "secondary" : "ghost"}
                size="sm"
                className="h-6 w-7 text-[10px] font-mono px-0"
                onClick={() => onUpdateStyle({ borderRadius: radius })}
              >
                {radius}px
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
