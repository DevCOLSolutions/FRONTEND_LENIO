"use client"

import React from "react"
import { PerformanceLevelItem } from "./types"
import { cn } from "@workspace/ui/lib/utils"
import { Flag } from "lucide-react"

interface ScaleVisualizerProps {
    minGrade: number
    maxGrade: number
    passingGrade: number
    performanceLevels: PerformanceLevelItem[]
    decimalPlaces?: number
    className?: string
    /** Sin marco ni título: para usarlo dentro de otra tarjeta. */
    bare?: boolean
    /** Acción (por ejemplo ajustar) que se dibuja en la esquina de cada nivel. */
    renderLevelAction?: (level: PerformanceLevelItem) => React.ReactNode
}

export function ScaleVisualizer({
    minGrade = 1.0,
    maxGrade = 5.0,
    passingGrade = 3.0,
    performanceLevels = [],
    decimalPlaces = 1,
    className,
    bare = false,
    renderLevelAction,
}: ScaleVisualizerProps) {
    const range = Math.max(0.01, maxGrade - minGrade)
    const passingPosition = Math.min(100, Math.max(0, ((passingGrade - minGrade) / range) * 100))

    return (
        <div className={cn("space-y-3", !bare && "rounded-lg border border-border bg-muted/30 p-4", className)}>
            {/* Header / Labels */}
            {!bare && (
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Escala de calificación</span>
                </div>
            )}

            {/* Visual Continuous Bar */}
            <div className="relative pt-6 pb-2">
                {/* Passing grade flag marker */}
                <div
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-300 z-20"
                    style={{ left: `${passingPosition}%` }}
                >
                    <span className="flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 text-xs font-medium text-foreground">
                        <Flag className="size-3" /> {passingGrade.toFixed(decimalPlaces)}
                    </span>
                    <div className="h-3 w-0.5 bg-foreground/40" />
                </div>

                {/* Performance Level Segments */}
                <div className="relative h-4 w-full overflow-hidden rounded-lg border border-border bg-muted">
                    {performanceLevels.map((lvl, index) => {
                        const stepVal = decimalPlaces === 0 ? 1 : decimalPlaces === 2 ? 0.01 : 0.1
                        const nextLvl = performanceLevels[index + 1]
                        const isAdjacent = Boolean(nextLvl && Math.abs(nextLvl.minGrade - lvl.maxGrade - stepVal) < stepVal * 0.5)
                        const isLast = index === performanceLevels.length - 1 && Math.abs(maxGrade - lvl.maxGrade) < stepVal * 0.5

                        const visualMax = isAdjacent && nextLvl ? nextLvl.minGrade : isLast ? maxGrade : lvl.maxGrade
                        const visualMin = index === 0 && Math.abs(lvl.minGrade - minGrade) < stepVal * 0.5 ? minGrade : lvl.minGrade

                        const start = Math.max(minGrade, Math.min(maxGrade, visualMin))
                        const end = Math.max(start, Math.min(maxGrade, visualMax))
                        const leftPercent = Math.max(0, Math.min(100, ((start - minGrade) / range) * 100))
                        const widthPercent = Math.max(0, Math.min(100 - leftPercent, ((end - start) / range) * 100))

                        return (
                            <div
                                key={lvl.id}
                                className="absolute top-0 h-full transition-all duration-150"
                                style={{
                                    left: `${leftPercent}%`,
                                    width: `${widthPercent}%`,
                                    backgroundColor: lvl.colorHex,
                                }}
                                title={`${lvl.name}: ${lvl.minGrade.toFixed(decimalPlaces)} - ${lvl.maxGrade.toFixed(decimalPlaces)}`}
                            >
                            </div>
                        )
                    })}
                </div>

                {/* Scale Axis Values */}
                <div className="flex justify-between text-xs font-medium text-muted-foreground mt-2 px-0.5">
                    <span>{minGrade.toFixed(decimalPlaces)}</span>
                    <span>{maxGrade.toFixed(decimalPlaces)}</span>
                </div>
            </div>

            {/* Level Legend Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 ">
                {performanceLevels.map((lvl) => (
                    <div
                        key={lvl.id}
                        className={cn("relative flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5", renderLevelAction && "pr-9")}
                    >
                        <span
                            className="size-2.5 shrink-0 rounded-lg"
                            style={{ backgroundColor: lvl.colorHex }}
                        />
                        <div className="min-w-0 flex-1 flex flex-col">
                            <span className="text-sm font-medium truncate">
                                {lvl.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {lvl.minGrade.toFixed(decimalPlaces)} — {lvl.maxGrade.toFixed(decimalPlaces)}
                            </span>
                        </div>
                        {renderLevelAction?.(lvl)}
                    </div>
                ))}
            </div>
        </div>
    )
}
