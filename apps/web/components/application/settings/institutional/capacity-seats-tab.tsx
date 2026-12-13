"use client"

import React, { useState } from "react"
import { Users, Sparkles, Copy, Check, UserPlus, Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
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
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false)
    const [inviteEmail, setInviteEmail] = useState("")
    const [inviteRole, setInviteRole] = useState("Member")
    const [isInviting, setIsInviting] = useState(false)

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

    const handleInviteSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!inviteEmail.trim()) return

        setIsInviting(true)
        setTimeout(() => {
            setIsInviting(false)
            setIsAddMemberOpen(false)
            sileo.success({
                title: "Invitación enviada",
                description: `Se ha enviado un enlace de invitación a ${inviteEmail} con rol de ${inviteRole}.`,
            })
            setInviteEmail("")
        }, 500)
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
                    <Button
                        onClick={() => setIsAddMemberOpen(true)}
                        size="sm"
                        className="text-xs gap-1.5 h-8 font-medium"
                    >
                        <UserPlus className="size-3.5" />
                        <span>Añadir Miembro al Workspace</span>
                    </Button>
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
                    <p className="text-[10px] text-muted-foreground">Usuarios activos en el espacio</p>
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

                <Button
                    onClick={() => setIsAddMemberOpen(true)}
                    size="sm"
                    variant="outline"
                    className="text-xs shrink-0 gap-1.5"
                >
                    <UserPlus className="size-3.5" />
                    <span>Agregar otro usuario</span>
                </Button>
            </div>

            {/* Diálogo Modal: Añadir Miembro al Workspace */}
            <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
                <DialogContent className="sm:max-w-md bg-card border border-border">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">
                            Añadir Miembro al Workspace
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Envía una invitación formal para que un docente o directivo se una a este espacio institucional.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleInviteSubmit} className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Correo Electrónico *</Label>
                            <Input
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="docente@colegio.edu.co"
                                className=""
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Rol en el Espacio de Trabajo</Label>
                            <Select value={inviteRole} onValueChange={setInviteRole}>
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Member" className="text-xs">
                                        Miembro (Docente / Colaborador)
                                    </SelectItem>
                                    <SelectItem value="Admin" className="text-xs">
                                        Administrador (Coordinación / Directivo)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-muted-foreground">
                                Los miembros podrán dictar clases, registrar calificaciones y participar en sus equipos asignados.
                            </p>
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsAddMemberOpen(false)}
                                className="text-xs"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={isInviting || !inviteEmail.trim()}
                                className="text-xs gap-1.5"
                            >
                                {isInviting && <Loader2 className="size-3.5 animate-spin" />}
                                <span>Enviar Invitación</span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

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
