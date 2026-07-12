"use client"

import { TemplatePage } from "@/types/builderTemplate/template-page"

interface BuilderCanvasProps {
    page: TemplatePage
    zoom: number
    showGrid: boolean
    children?: React.ReactNode
}

const DIMENSIONES_MM = {
    a4: { width: 210, height: 297 },
    carta: { width: 216, height: 279 },
}

const GRID_COLUMNS = 12
const ROW_HEIGHT_MM = 8

export default function BuilderCanvas({ page, zoom, showGrid, children }: BuilderCanvasProps) {
    const dim = DIMENSIONES_MM[page.tamano]
    const anchoUtilMm = dim.width - page.margenes.left - page.margenes.right
    const alturaUtilMm = dim.height - page.margenes.top - page.margenes.bottom
    const colWidthMm = anchoUtilMm / GRID_COLUMNS

    return (
        <div className="flex-1 overflow-auto min-h-0 bg-muted/30 flex justify-center py-10">
            <div
                className="bg-white shadow-sm border origin-top relative"
                style={{
                    width: `${dim.width}mm`,
                    height: `${dim.height}mm`,
                    transform: `scale(${zoom})`,
                }}
            >
                <div
                    className="absolute overflow-hidden"
                    style={{
                        top: `${page.margenes.top}mm`,
                        bottom: `${page.margenes.bottom}mm`,
                        left: `${page.margenes.left}mm`,
                        right: `${page.margenes.right}mm`,
                    }}
                >
                    {showGrid && (
                        <div
                            className="absolute inset-0 pointer-events-none border-r border-b"
                            style={{ borderColor: "rgba(59, 130, 246, 0.20)" }}
                        >
                            <svg
                                className="absolute inset-0"
                                width={`${anchoUtilMm}mm`}
                                height={`${alturaUtilMm}mm`}
                                viewBox={`0 0 ${anchoUtilMm} ${alturaUtilMm}`}
                            >
                                <defs>
                                    <pattern
                                        id="grid-pattern"
                                        width={colWidthMm}
                                        height={ROW_HEIGHT_MM}
                                        patternUnits="userSpaceOnUse"
                                    >
                                        <path
                                            d={`M ${colWidthMm} 0 L 0 0 0 ${ROW_HEIGHT_MM}`}
                                            fill="none"
                                            stroke="rgba(59, 130, 246, 0.35)"
                                            strokeWidth="0.3"
                                        />
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                            </svg>
                        </div>
                    )}

                    <div
                        className="relative grid"
                        style={{
                            gridTemplateColumns: `repeat(${GRID_COLUMNS}, 1fr)`,
                            gridAutoRows: `minmax(${ROW_HEIGHT_MM}mm, auto)`, // ← el cambio clave
                        }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}