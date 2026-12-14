"use client"

import React, { useState, useEffect, type ReactNode } from "react"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import {
  TemplateNodeBorder,
  TemplateNodeStyle,
  TextAlign,
  VerticalAlign,
} from "@/types/builderTemplate/node/template-style"
import { DOCUMENT_FONTS, injectGoogleFont } from "../document-setup-inspector"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import InspectorSection from "../inspector-section"
import InspectorLabel from "../inspector-label"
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
  ChevronDown,
  AlignHorizontalJustifyCenter,
  Type,
  CaseSensitive,
  Palette,
  Minus,
  Spline,
  SquareRoundCorner,
  PaintBucket,
} from "lucide-react"

interface BlockStyleInspectorProps {
  node: TemplateNode
  onUpdateStyle: (style: Partial<TemplateNodeStyle>) => void
  onUpdateProps?: (props: Record<string, unknown>) => void
  /** Contenido extra al inicio de la sección de tipografía (estilos rápidos de texto). */
  typographyExtra?: ReactNode
}

type BorderSide = "borderTop" | "borderRight" | "borderBottom" | "borderLeft"

const INHERIT_FONT = "inherit"
const BORDER_WIDTHS = [1, 2, 3, 4]
const BORDER_STYLES: Array<"solid" | "dashed" | "dotted"> = ["solid", "dashed", "dotted"]

export default function BlockStyleInspector({
  node,
  onUpdateStyle,
  onUpdateProps,
  typographyExtra,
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

  const blockFont = style.fontFamily
  useEffect(() => {
    if (blockFont) injectGoogleFont(blockFont)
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

  const toolbar = "flex gap-0.5 rounded-md border bg-background p-0.5"
  const allBorders = hasSide("borderTop") && hasSide("borderRight") && hasSide("borderBottom") && hasSide("borderLeft")
  const noBorders = !hasSide("borderTop") && !hasSide("borderRight") && !hasSide("borderBottom") && !hasSide("borderLeft")

  const alignBtn = <T extends string>(current: T, value: T, title: string, Icon: typeof AlignLeft, onClick: (v: T) => void) => (
    <Button
      key={value}
      type="button"
      variant={current === value ? "secondary" : "ghost"}
      size="icon"
      className="size-8"
      title={title}
      onClick={() => onClick(value)}
    >
      <Icon className="size-4" />
    </Button>
  )

  return (
    <div className="flex flex-col">
      <InspectorSection title="Alineación">
        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={AlignHorizontalJustifyCenter}>Horizontal</InspectorLabel>
          <div className={toolbar}>
            {alignBtn(currentAlign, "left", "Alinear a la izquierda", AlignLeft, handleAlignChange)}
            {alignBtn(currentAlign, "center", "Centrar", AlignCenter, handleAlignChange)}
            {alignBtn(currentAlign, "right", "Alinear a la derecha", AlignRight, handleAlignChange)}
            {alignBtn(currentAlign, "justify", "Justificar", AlignJustify, handleAlignChange)}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={AlignVerticalJustifyCenter}>Vertical</InspectorLabel>
          <div className={toolbar}>
            {alignBtn(currentVerticalAlign, "top", "Alinear arriba", AlignVerticalJustifyStart, handleVerticalAlignChange)}
            {alignBtn(currentVerticalAlign, "middle", "Centrar verticalmente", AlignVerticalJustifyCenter, handleVerticalAlignChange)}
            {alignBtn(currentVerticalAlign, "bottom", "Alinear abajo", AlignVerticalJustifyEnd, handleVerticalAlignChange)}
          </div>
        </div>
      </InspectorSection>

      <InspectorSection title="Tipografía y formato">
        {typographyExtra}

        <div className="flex flex-col gap-1.5">
          <InspectorLabel icon={Type}>Fuente</InspectorLabel>
          <Select
            value={style.fontFamily || INHERIT_FONT}
            onValueChange={(val) => {
              const font = val === INHERIT_FONT ? undefined : val
              if (font) injectGoogleFont(font)
              onUpdateStyle({ fontFamily: font })
            }}
          >
            <SelectTrigger className="w-full" style={{ fontFamily: style.fontFamily }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={INHERIT_FONT}>Heredar del documento</SelectItem>
              {DOCUMENT_FONTS.map((f) => (
                <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={CaseSensitive}>Tamaño (pt)</InspectorLabel>
          <Input
            type="number"
            min={6}
            max={72}
            value={currentFontSize}
            onChange={(e) => {
              const val = Number(e.target.value)
              if (val > 0) onUpdateStyle({ fontSize: val })
            }}
            className="w-20 text-center"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={Bold}>Estilo</InspectorLabel>
          <div className={toolbar}>
            <Button type="button" variant={isBold ? "secondary" : "ghost"} size="icon" className="size-8" title="Negrita" onClick={() => onUpdateStyle({ bold: !isBold })}>
              <Bold className="size-4" />
            </Button>
            <Button type="button" variant={isItalic ? "secondary" : "ghost"} size="icon" className="size-8" title="Cursiva" onClick={() => onUpdateStyle({ italic: !isItalic })}>
              <Italic className="size-4" />
            </Button>
            <Button type="button" variant={isUnderline ? "secondary" : "ghost"} size="icon" className="size-8" title="Subrayado" onClick={() => onUpdateStyle({ underline: !isUnderline })}>
              <Underline className="size-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={Palette}>Color del texto</InspectorLabel>
          <input
            type="color"
            value={style.color || "#000000"}
            onChange={(e) => onUpdateStyle({ color: e.target.value })}
            className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
            title="Elegir color de texto"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <InspectorLabel icon={PaintBucket}>Fondo del bloque</InspectorLabel>
          <div className="flex items-center gap-2">
            {style.backgroundColor && (
              <button type="button" onClick={() => onUpdateStyle({ backgroundColor: undefined })} className="text-xs text-muted-foreground hover:text-foreground hover:underline">
                Quitar
              </button>
            )}
            <input
              type="color"
              value={style.backgroundColor || "#ffffff"}
              onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
              className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
              title="Elegir color de fondo"
            />
          </div>
        </div>
      </InspectorSection>

      <InspectorSection title="Bordes">
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant={noBorders ? "secondary" : "outline"} className="h-8 px-2 text-sm" onClick={removeAllBorders}>
            Ninguno
          </Button>
          <Button type="button" variant={allBorders ? "secondary" : "outline"} className="h-8 px-2 text-sm" onClick={applyAllBorders}>
            Todos
          </Button>
        </div>

        <Collapsible defaultOpen={!noBorders && !allBorders}>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant={!noBorders && !allBorders ? "secondary" : "outline"}
              className="group h-8 w-full justify-between px-2 text-sm"
            >
              Personalizado
              <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ["borderTop", "Arriba"],
                    ["borderBottom", "Abajo"],
                    ["borderLeft", "Izq."],
                    ["borderRight", "Der."],
                  ] as const
                ).map(([side, label]) => (
                  <Button key={side} type="button" variant={hasSide(side) ? "secondary" : "outline"} className="h-8 px-1 text-sm" onClick={() => toggleSide(side)}>
                    {label}
                  </Button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <InspectorLabel icon={Minus}>Grosor</InspectorLabel>
                <div className={toolbar}>
                  {BORDER_WIDTHS.map((w) => (
                    <Button key={w} type="button" variant={activeBorderWidth === w ? "secondary" : "ghost"} className="h-8 px-2 text-sm" onClick={() => handleWidthChange(w)}>
                      {w}px
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <InspectorLabel icon={Spline}>Trazo</InspectorLabel>
                <div className={toolbar}>
                  {BORDER_STYLES.map((st) => (
                    <Button key={st} type="button" variant={activeBorderStyle === st ? "secondary" : "ghost"} className="h-8 px-2 text-sm" onClick={() => handleStyleChange(st)}>
                      {st === "solid" ? "Sólido" : st === "dashed" ? "Líneas" : "Puntos"}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <InspectorLabel icon={Palette}>Color</InspectorLabel>
                <input
                  type="color"
                  value={activeBorderColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
                  title="Elegir color de borde"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <InspectorLabel icon={SquareRoundCorner}>Redondeo de esquinas</InspectorLabel>
                <div className={toolbar}>
                  {[0, 2, 4, 8].map((radius) => (
                    <Button key={radius} type="button" variant={(style.borderRadius || 0) === radius ? "secondary" : "ghost"} className="h-8 px-2 text-sm" onClick={() => onUpdateStyle({ borderRadius: radius })}>
                      {radius}px
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </InspectorSection>
    </div>
  )
}
