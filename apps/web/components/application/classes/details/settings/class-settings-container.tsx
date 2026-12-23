"use client"

import React, { useRef, useState } from "react"
import { CalendarDays, ChevronDown, ClipboardCheck, IdCard, Scale, Trash2, type LucideIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { Clase } from "@/types/classes"
import { IdentitySection } from "./sections/identity-section"
import { GeneralSection } from "./sections/general-section"
import { PeriodsSection } from "./sections/periods-section"
import { DescriptorsSection } from "./sections/descriptors-section"
import { GradingSection } from "./sections/grading-section"
import { AttendanceSection } from "./sections/attendance-section"
import { DeleteSection } from "./sections/delete-section"

type ViewId = "identity" | "academic" | "periods" | "descriptors" | "scale" | "levels" | "schedule" | "days-off" | "delete"

interface View {
    id: ViewId
    label: string
    description: string
}

const GROUPS: { label: string; icon: LucideIcon; views: View[] }[] = [
    {
        label: "General",
        icon: IdCard,
        views: [
            { id: "identity", label: "Identidad", description: "Nombre, descripción y apariencia de la clase." },
            { id: "academic", label: "Datos académicos", description: "Información académica de la clase." },
        ],
    },
    {
        label: "Periodos",
        icon: CalendarDays,
        views: [
            { id: "periods", label: "Periodos", description: "Nombres, pesos y fechas de cada periodo." },
        ],
    },
    {
        label: "Valoración",
        icon: Scale,
        views: [
            { id: "scale", label: "Escala", description: "Notas mínima, máxima y aprobatoria, decimales y redondeo." },
            { id: "levels", label: "Niveles de desempeño", description: "Rango de notas que corresponde a cada nivel." },
            { id: "descriptors", label: "Descriptores", description: "El juicio valorativo que recibe cada estudiante según su nivel, por periodo." },
        ],
    },
    {
        label: "Asistencia",
        icon: ClipboardCheck,
        views: [
            { id: "schedule", label: "Horario", description: "Cada periodo tiene su horario. Con él Lenio prepara las sesiones para pasar lista." },
            { id: "days-off", label: "Días sin clase", description: "Festivos y días con actividades distintas, por periodo." },
        ],
    },
]

const DELETE_VIEW: View = { id: "delete", label: "Acciones irreversibles", description: "Archiva la clase o envíala a la papelera." }
const VIEWS: View[] = [...GROUPS.flatMap((g) => g.views), DELETE_VIEW]

// Enlaces que llegan de otras pantallas (?seccion=periods)
const ALIASES: Record<string, ViewId> = { general: "identity", grading: "scale", attendance: "schedule" }
const viewFromParam = (param: string | null): ViewId | null => {
    if (!param) return null
    return ALIASES[param] ?? VIEWS.find((v) => v.id === param)?.id ?? null
}

const itemClass = (isActive: boolean) =>
    cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
        isActive ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
    )

export default function ClassSettingsContainer({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const wanted = viewFromParam(useSearchParams().get("seccion"))
    const [active, setActive] = useState<ViewId>(wanted ?? "identity")
    const [lastWanted, setLastWanted] = useState(wanted)
    if (wanted !== lastWanted) {
        setLastWanted(wanted)
        if (wanted) setActive(wanted)
    }
    const scrollRef = useRef<HTMLDivElement>(null)

    const goTo = (id: ViewId) => {
        setActive(id)
        scrollRef.current?.scrollTo({ top: 0 })
    }

    const view = VIEWS.find((v) => v.id === active)!

    // Escala y niveles comparten formulario: se queda montado al pasar de una vista a la otra para no perder cambios.
    const renderContent = () => {
        switch (active) {
            case "identity":
                return <IdentitySection clase={clase} />
            case "academic":
                return <GeneralSection clase={clase} />
            case "periods":
                return <PeriodsSection classId={classId} />
            case "descriptors":
                return <DescriptorsSection classId={classId} />
            case "scale":
            case "levels":
                return <GradingSection classId={classId} view={active} />
            case "schedule":
                return <AttendanceSection key="schedule" clase={clase} kind="schedule" />
            case "days-off":
                return <AttendanceSection key="days-off" clase={clase} kind="daysOff" />
            case "delete":
                return <DeleteSection clase={clase} />
        }
    }

    return (
        <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden px-6 pt-5 md:flex-row md:gap-8">
            <div className="md:hidden">
                <Select value={active} onValueChange={(v) => v && goTo(v as ViewId)}>
                    <SelectTrigger aria-label="Sección de configuración" className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {GROUPS.map((group) => (
                            <SelectGroup key={group.label}>
                                <SelectLabel>{group.label}</SelectLabel>
                                {group.views.map((v) => (
                                    <SelectItem key={v.id} value={v.id}>
                                        {v.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        ))}
                        <SelectItem value={DELETE_VIEW.id}>{DELETE_VIEW.label}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <nav aria-label="Secciones de configuración" className="hidden w-56 shrink-0 flex-col gap-1 overflow-y-auto pb-5 md:flex">
                {GROUPS.map(({ label, icon: Icon, views }) =>
                    // Un grupo con una sola opción es un enlace directo: no hay nada que desplegar
                    views.length === 1 ? (
                        <button key={label} type="button" onClick={() => goTo(views[0]!.id)} aria-current={active === views[0]!.id ? "page" : undefined} className={itemClass(active === views[0]!.id)}>
                            <Icon className="size-4" />
                            {label}
                        </button>
                    ) : (
                    <Collapsible key={label} defaultOpen>
                        <CollapsibleTrigger className="group flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted/60">
                            <Icon className="size-4 text-muted-foreground" />
                            {label}
                            <ChevronDown className="ml-auto size-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <div className="ml-5 space-y-0.5 border-l border-border pl-2">
                                {views.map((v) => (
                                    <button key={v.id} type="button" onClick={() => goTo(v.id)} aria-current={active === v.id ? "page" : undefined} className={itemClass(active === v.id)}>
                                        {v.label}
                                    </button>
                                ))}
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                    )
                )}
                <button type="button" onClick={() => goTo("delete")} aria-current={active === "delete" ? "page" : undefined} className={itemClass(active === "delete")}>
                    <Trash2 className="size-4" />
                    {DELETE_VIEW.label}
                </button>
            </nav>

            <div ref={scrollRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
                <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-6">
                    <header className="space-y-1">
                        <h2 className="font-heading text-xl font-medium tracking-tight text-foreground">{view.label}</h2>
                        <p className="text-sm text-muted-foreground">{view.description}</p>
                    </header>
                    {renderContent()}
                </div>
            </div>
        </div>
    )
}
