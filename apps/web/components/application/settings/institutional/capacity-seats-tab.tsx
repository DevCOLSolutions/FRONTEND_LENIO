"use client"

import React, { useState } from "react"
import { Users, Sparkles, Copy, Check, CheckCircle2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { InviteTeachersDialog } from "@/components/application/academic/teachers/invite-teachers-dialog"
import { sileo } from "sileo"

interface CapacitySeatsTabProps {
    maxSeats: number
    membersCount: number
    availableSeats: number
    seatPercentage: number
    trialDays: number
    isTrial: boolean
    wsId: string
    slug: string
}

export function CapacitySeatsTab({
    maxSeats,
    membersCount,
    availableSeats,
    seatPercentage,
    trialDays,
    isTrial,
    wsId,
    slug,
}: CapacitySeatsTabProps) {
    const [copiedSlug, setCopiedSlug] = useState(false)
    const handleCopySlug = () => {
        const fullUrl = `${window.location.origin}/w/${slug || wsId}`
        navigator.clipboard.writeText(fullUrl)
        setCopiedSlug(true)
        sileo.success({
            title: "Enlace copiado",
            description: "El enlace público del espacio institucional ha sido copiado al portapapeles.",
        })
        setTimeout(() => setCopiedSlug(false), 2000)
    }

    return (
        <div className="p-6 rounded-xl border border-border bg-card text-card-foreground shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        Capacidad y Asientos Docentes
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Supervisa las plazas existentes y vincula nuevos docentes o administrativos al espacio.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <InviteTeachersDialog />
                </div>
            </div>

            {/* Cuadrícula de Métricas de Plazas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center justify-between text-muted-foreground">
                        <span className="text-xs font-medium">Plazas Totales</span>
                        <Users className="size-4" />
                    </div>
                    <p className="text-2xl font-bold text-foreground leading-none">{maxSeats}</p>
                    <p className="text-[10px] text-muted-foreground">Capacidad contratada o en prueba</p>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center justify-between text-muted-foreground">
                        <span className="text-xs font-medium">Plazas Ocupadas</span>
                        <Users className="size-4" />
                    </div>
                    <p className="text-2xl font-bold text-foreground leading-none">{membersCount}</p>
                    <p className="text-[10px] text-muted-foreground">Miembros e invitaciones pendientes</p>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center justify-between text-muted-foreground">
                        <span className="text-xs font-medium">Plazas Disponibles</span>
                        <CheckCircle2 className="size-4" />
                    </div>
                    <p className="text-2xl font-bold text-foreground leading-none">{availableSeats}</p>
                    <p className="text-[10px] text-muted-foreground">Cupos libres para asignar</p>
                </div>
            </div>

            {/* Barra de Progreso Monocromática */}
            <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                    <span className="text-foreground">{membersCount} de {maxSeats} plazas ocupadas ({seatPercentage}%)</span>
                    <span>{availableSeats} plazas disponibles</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden border border-border/60">
                    <div
                        className="h-full bg-foreground transition-all duration-300 rounded-full"
                        style={{ width: `${seatPercentage}%` }}
                    />
                </div>
            </div>

            {/* Aviso Informativo Minimalista */}
            <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                    <Sparkles className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                        <p className="font-medium text-foreground">
                            {isTrial ? "Período de Prueba Institucional Activo" : "Capacidad Institucional Asignada"}
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            {isTrial
                                ? `Tu espacio cuenta con ${trialDays} días de prueba y hasta ${maxSeats} plazas incluidas. Los docentes podrán colaborar en clases, formatos y equipos.`
                                : `Tu espacio cuenta con un límite de ${maxSeats} plazas activas para el cuerpo docente.`}
                        </p>
                    </div>
                </div>

            </div>

            {/* Enlace público institucional */}
            <div className="pt-2 border-t border-border/60 space-y-2">
                <Label className="text-xs font-medium text-foreground">
                    Enlace público del espacio institucional
                </Label>
                <div className="flex items-center gap-2">
                    <Input
                        readOnly
                        value={`${typeof window !== "undefined" ? window.location.origin : ""}/w/${slug || wsId}`}
                        className="bg-muted/40 font-mono text-foreground"
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopySlug}
                        className="text-xs gap-1.5 shrink-0"
                    >
                        {copiedSlug ? <Check className="size-3.5 text-foreground" /> : <Copy className="size-3.5" />}
                        <span>{copiedSlug ? "Copiado" : "Copiar"}</span>
                    </Button>
                </div>
            </div>
        </div>
    )
}
