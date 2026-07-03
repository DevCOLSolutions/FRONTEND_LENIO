"use client"

import { Clock, Calendar } from "lucide-react"
import { lenioPalette } from "@/lib/palette"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"

type EstadoAgenda = "completada" | "en-curso" | "siguiente" | "pendiente"

interface ClaseAgenda {
    id: string
    nombre: string
    grado: string
    lugar?: string
    horaInicio: string
    horaFin: string
    estado: EstadoAgenda
    emoji: string
    paletteId: string
}

const mockClasesHoy: ClaseAgenda[] = [
    {
        id: "1",
        nombre: "Matemáticas",
        grado: "9° A",
        lugar: "Salón 102",
        horaInicio: "07:00 AM",
        horaFin: "08:30 AM",
        estado: "completada",
        emoji: "📐",
        paletteId: "forest",
    },
    {
        id: "2",
        nombre: "Física",
        grado: "10° B",
        lugar: "Laboratorio",
        horaInicio: "09:00 AM",
        horaFin: "10:30 AM",
        estado: "en-curso",
        emoji: "🔬",
        paletteId: "navy",
    },
    {
        id: "3",
        nombre: "Geometría",
        grado: "9° B",
        lugar: "Salón 104",
        horaInicio: "11:00 AM",
        horaFin: "12:30 PM",
        estado: "siguiente",
        emoji: "📏",
        paletteId: "amber",
    },
]

const estadoConfig: Record<EstadoAgenda, { label: string; className: string; pulse?: boolean }> = {
    "completada": {
        label: "Completada",
        className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    "en-curso": {
        label: "En curso",
        className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        pulse: true,
    },
    "siguiente": {
        label: "Siguiente",
        className: "bg-muted text-muted-foreground",
    },
    "pendiente": {
        label: "Pendiente",
        className: "bg-muted text-muted-foreground",
    },
}

export function ScheduleToday() {
    return (
        <div className="lg:col-span-2 border rounded-2xl p-5 bg-card text-card-foreground flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    Tu agenda de hoy:<span className="underline">02 de julio de 2026</span>
                </h3>
                <span className="text-xs text-muted-foreground">
                    Tienes {mockClasesHoy.length} clases programadas
                </span>
            </div>

            {/* Lista */}
            <div className="flex flex-col gap-2">

                {mockClasesHoy.map((clase) => {
                    const color = lenioPalette.find(c => c.id === clase.paletteId)
                    const estado = estadoConfig[clase.estado]

                    return (
                        <div
                            key={clase.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted/70 transition-colors border border-transparent hover:border-border/50 gap-4"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {/* Emoji con fondo de paleta */}
                                <div
                                    className="size-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105"
                                    style={{ backgroundColor: `${color?.hex}` }}
                                >
                                    <div className="bg-white/80 dark:bg-zinc-950/90 rounded-lg w-9 h-9 flex items-center justify-center text-xl">{clase.emoji}</div>
                                </div>

                                {/* Info */}
                                <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{clase.nombre}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                        {clase.grado}{clase.lugar ? ` • ${clase.lugar}` : ""}
                                    </p>
                                </div>
                            </div>

                            {/* Hora, estado y acción */}
                            <div className="flex items-center gap-4 shrink-0">
                                <div className="text-right">
                                    <p className="text-xs font-medium">
                                        {clase.horaInicio} - {clase.horaFin}
                                    </p>
                                    <div className="mt-1 flex justify-end">
                                        <span className={cn(
                                            "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium",
                                            estado.className,
                                            estado.pulse && "animate-pulse"
                                        )}>
                                            {estado.label}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-xs gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all font-medium px-2.5 sm:px-3 bg-background/50"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // Acción para ver planeación de la clase
                                    }}
                                >
                                    <Calendar className="size-3.5" />
                                    <span className="hidden sm:inline">Ver planeación</span>
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}