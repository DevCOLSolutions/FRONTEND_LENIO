"use client"
import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"

import React, { useContext } from "react"
import { Hash } from "lucide-react"
import { CodigoNumeracionNode } from "@/types/builderTemplate/template-node"
import { PreviewContext } from "../preview-context"

interface CodigoNumeracionRendererProps {
    node: CodigoNumeracionNode
}

function formatCounter(num: number, padding?: number): string {
    if (!padding || padding <= 1) return String(num)
    return String(num).padStart(padding, "0")
}

export default function CodigoNumeracionRenderer({ node }: CodigoNumeracionRendererProps) {
    const isPreview = useContext(PreviewContext)
    const {
        segmentos = [],
        separador = "-",
        inicio = 1,
        rellenoCeros = 0,
        autoAsignar = true,
        valorManual = "",
        valorActual = "",
    } = node.props

    const align = node.style?.align ?? "left"
    const fontSize = node.style?.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const fontFamily = node.style?.fontFamily
    const isBold = node.style?.bold ?? true
    const isItalic = node.style?.italic ?? false
    const color = node.style?.color

    const justifyClass =
        align === "center"
            ? "justify-center text-center"
            : align === "right"
            ? "justify-end text-right"
            : "justify-start text-left"

    // Generar string para preview / producción
    const formattedCounter = formatCounter(inicio, rellenoCeros)

    const resolvedSegments = segmentos.map((seg) => {
        if (seg.type === "fijo") {
            return seg.value || ""
        }
        return formattedCounter
    })

    const generatedPreviewCode = resolvedSegments.join(separador)
    const finalDisplayValue = valorActual || (autoAsignar ? generatedPreviewCode : (valorManual || generatedPreviewCode))

    if (isPreview) {
        return (
            <div
                className={`w-full h-full flex items-center px-2 py-1 ${justifyClass}`}
                style={{
                    fontFamily,
                    fontSize: fontSizeCss(fontSize),
                    fontWeight: isBold ? 700 : 400,
                    fontStyle: isItalic ? "italic" : "normal",
                    color,
                }}
            >
                <span className="tracking-tight select-none">
                    {finalDisplayValue}
                </span>
            </div>
        )
    }

    // Modo Canvas / Editor: Mostrar la composición con badge visual para el contador
    return (
        <div
            className={`w-full h-full flex items-center px-2 py-1 select-none overflow-hidden ${justifyClass}`}
            style={{
                fontFamily,
                fontSize: fontSizeCss(fontSize),
                fontWeight: isBold ? 700 : 400,
                fontStyle: isItalic ? "italic" : "normal",
                color,
            }}
        >
            <div className="inline-flex items-center gap-1 max-w-full flex-wrap">
                <span className="p-0.5 rounded bg-muted text-muted-foreground shrink-0" title="Código de numeración">
                    <Hash className="size-3" />
                </span>

                <div className="inline-flex items-center gap-0.5">
                    {segmentos.map((seg, idx) => {
                        const isLast = idx === segmentos.length - 1
                        if (seg.type === "fijo") {
                            return (
                                <React.Fragment key={seg.id || idx}>
                                    <span className="font-mono text-foreground font-semibold">
                                        {seg.value || <span className="text-muted-foreground/50 italic">vacio</span>}
                                    </span>
                                    {!isLast && separador && (
                                        <span className="text-muted-foreground font-mono px-0.5">{separador}</span>
                                    )}
                                </React.Fragment>
                            )
                        }

                        // Segmento contador
                        return (
                            <React.Fragment key={seg.id || idx}>
                                <span
                                    className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-primary/10 text-primary border border-primary/20 shadow-2xs"
                                    title={autoAsignar ? `Contador automático (inicia en ${inicio})` : "Asignación manual"}
                                >
                                    {autoAsignar ? `{AUTO: ${formattedCounter}}` : "{MANUAL}"}
                                </span>
                                {!isLast && separador && (
                                    <span className="text-muted-foreground font-mono px-0.5">{separador}</span>
                                )}
                            </React.Fragment>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
