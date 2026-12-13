"use client"

import React, { useState } from "react"
import { School } from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"

export function GradingScaleTab() {
    const [gradingScale, setGradingScale] = useState("1.0 - 5.0")
    const [passingGrade, setPassingGrade] = useState("3.0")
    const [decimals, setDecimals] = useState("1")

    const equivalenceLevels = [
        {
            initial: "S",
            name: "Desempeño Superior",
            description: "Supera holgadamente los objetivos y competencias propuestas.",
            range: "4.6 - 5.0",
        },
        {
            initial: "A",
            name: "Desempeño Alto",
            description: "Alcanza la totalidad de los logros y competencias esperadas.",
            range: "4.0 - 4.5",
        },
        {
            initial: "B",
            name: "Desempeño Básico",
            description: "Cumple con los requerimientos mínimos de aprobación académica.",
            range: "3.0 - 3.9",
        },
        {
            initial: "BJ",
            name: "Desempeño Bajo",
            description: "No alcanza los logros previstos; requiere actividades de apoyo y recuperación.",
            range: "1.0 - 2.9",
        },
    ]

    return (
        <div className="p-6 rounded-xl border border-border bg-card text-card-foreground shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        Escala de Valoración Nacional y Sistema de Evaluación
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Equivalencias de calificación con los estándares del sistema educativo oficial.
                    </p>
                </div>

                <Badge variant="outline" className="text-xs w-fit">
                    Decreto 1290 / MEN Oficial
                </Badge>
            </div>

            {/* Marco Normativo Minimalista */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border/70 flex items-start gap-3">
                <School className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                <div className="text-xs space-y-1 text-muted-foreground leading-relaxed">
                    <span className="font-medium text-foreground">
                        Marco Normativo del Sistema Nacional de Evaluación:
                    </span>{" "}
                    Los establecimientos educativos deben expresar los informes de evaluación en términos de la escala de valoración nacional:{" "}
                    <strong className="text-foreground">Desempeño Superior</strong>,{" "}
                    <strong className="text-foreground">Desempeño Alto</strong>,{" "}
                    <strong className="text-foreground">Desempeño Básico</strong> y{" "}
                    <strong className="text-foreground">Desempeño Bajo</strong>.
                </div>
            </div>

            {/* Parámetros de Calificación */}
            <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-foreground">Escala de Calificación</Label>
                    <Select value={gradingScale} onValueChange={setGradingScale}>
                        <SelectTrigger className="bg-background/50">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1.0 - 5.0" className="text-xs">1.0 a 5.0 (Numérica Colombia)</SelectItem>
                            <SelectItem value="0 - 10" className="text-xs">0 a 10 (Numérica México / España)</SelectItem>
                            <SelectItem value="0 - 100" className="text-xs">0 a 100 (Porcentual)</SelectItem>
                            <SelectItem value="CUALITATIVA" className="text-xs">Cualitativa (Por Niveles)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-foreground">Nota Mínima Aprobatoria</Label>
                    <Input
                        value={passingGrade}
                        onChange={(e) => setPassingGrade(e.target.value)}
                        className="bg-background/50"
                    />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-foreground">Precisión (Decimales)</Label>
                    <Select value={decimals} onValueChange={setDecimals}>
                        <SelectTrigger className="bg-background/50">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="0" className="text-xs">Sin decimales (Enteros)</SelectItem>
                            <SelectItem value="1" className="text-xs">1 decimal (ej: 4.5)</SelectItem>
                            <SelectItem value="2" className="text-xs">2 decimales (ej: 4.55)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Tabla de Rangos de Equivalencia Monocromática */}
            <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Rangos de Equivalencia Institucional
                </h4>

                <div className="divide-y divide-border border border-border rounded-xl overflow-hidden text-xs">
                    {equivalenceLevels.map((lvl) => (
                        <div
                            key={lvl.name}
                            className="p-3.5 bg-card hover:bg-muted/30 transition-colors flex items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="size-7 rounded-lg border border-border bg-muted/50 text-foreground font-semibold flex items-center justify-center text-xs shrink-0">
                                    {lvl.initial}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-medium text-foreground">{lvl.name}</p>
                                    <p className="text-[11px] text-muted-foreground truncate">{lvl.description}</p>
                                </div>
                            </div>
                            <Badge variant="outline" className="font-mono text-xs text-foreground bg-muted/40 shrink-0">
                                {lvl.range}
                            </Badge>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
