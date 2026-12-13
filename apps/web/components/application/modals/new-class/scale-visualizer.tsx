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
}

export function ScaleVisualizer({
    minGrade = 1.0,
    maxGrade = 5.0,
    passingGrade = 3.0,
    performanceLevels = [],
    decimalPlaces = 1,
    className,
}: ScaleVisualizerProps) {
    const range = Math.max(0.01, maxGrade - minGrade)
    const passingPosition = Math.min(100, Math.max(0, ((passingGrade - minGrade) / range) * 100))

    return (
        <div className={cn("space-y-3 rounded-lg border border-border bg-gradient-to-b from-slate-50/70 to-slate-100/40 p-4.5", className)}>
            {/* Header / Labels */}
            <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">
                    Escala de Calificación
                </span>

            </div>

            {/* Visual Continuous Bar */}
            <div className="relative pt-6 pb-2">
                {/* Passing grade flag marker */}
                <div
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-300 z-20"
                    style={{ left: `${passingPosition}%` }}
                >
                    <span className="bg-muted text-primary-foreground dark:bg-card text-xs font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center gap-0.5">
                        <Flag className="size-2.5" /> {passingGrade.toFixed(decimalPlaces)}
                    </span>
                    <div className="w-0.5 h-3 bg-muted dark:bg-card" />
                </div>

                {/* Performance Level Segments */}
                <div className="h-4 w-full rounded-full overflow-hidden relative shadow-inner bg-muted border border-border">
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
                                className="h-full absolute top-0 transition-all duration-150 group"
                                style={{
                                    left: `${leftPercent}%`,
                                    width: `${widthPercent}%`,
                                    backgroundColor: lvl.colorHex,
                                }}
                                title={`${lvl.name}: ${lvl.minGrade.toFixed(decimalPlaces)} - ${lvl.maxGrade.toFixed(decimalPlaces)}`}
                            >
                                <div className="absolute inset-0 bg-card opacity-0 group-hover:opacity-100 transition-opacity" />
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
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-card border border-border shadow-2xs"
                    >
                        <span
                            className="size-2.5 rounded-full shrink-0 shadow-xs"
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
                    </div>
                ))}
            </div>
        </div>
    )
}
