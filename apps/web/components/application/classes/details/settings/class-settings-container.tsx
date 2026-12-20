"use client"

import React, { useEffect, useRef, useState } from "react"
import { CalendarDays, ClipboardCheck, Info, Scale, Trash2, type LucideIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { cn } from "@workspace/ui/lib/utils"
import { Clase } from "@/types/classes"
import { GeneralSection } from "./sections/general-section"
import { PeriodsSection } from "./sections/periods-section"
import { GradingSection } from "./sections/grading-section"
import { AttendanceSection } from "./sections/attendance-section"
import { DeleteSection } from "./sections/delete-section"

type SectionId = "general" | "periods" | "grading" | "attendance" | "delete"

const SECTIONS: { id: SectionId; label: string; description: string; icon: LucideIcon }[] = [
    { id: "general", label: "General", description: "Datos de la clase.", icon: Info },
    { id: "periods", label: "Periodos", description: "Fechas de inicio y cierre de cada periodo.", icon: CalendarDays },
    { id: "grading", label: "Valoración", description: "Escala, niveles de desempeño y descriptores.", icon: Scale },
    { id: "attendance", label: "Asistencia", description: "Horario y días sin clase por periodo.", icon: ClipboardCheck },
    { id: "delete", label: "Acciones irreversibles", description: "Acciones que no se pueden deshacer.", icon: Trash2 },
]

export default function ClassSettingsContainer({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const [active, setActive] = useState<SectionId>("general")
    const scrollRef = useRef<HTMLDivElement>(null)
    const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({})

    // El ítem activo del sidebar sigue a la sección que se está leyendo
    useEffect(() => {
        const root = scrollRef.current
        if (!root) return
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
                if (visible) setActive(visible.target.id.replace("settings-", "") as SectionId)
            },
            { root, rootMargin: "0px 0px -70% 0px", threshold: 0 }
        )
        Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el))

        // La última sección es corta y nunca llega arriba: al tocar el fondo de la página se da por activa
        const lastId = SECTIONS[SECTIONS.length - 1]!.id
        const onScroll = () => {
            if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) setActive(lastId)
        }
        root.addEventListener("scroll", onScroll, { passive: true })

        return () => {
            observer.disconnect()
            root.removeEventListener("scroll", onScroll)
        }
    }, [])

    // Enlaces desde el tablero (?seccion=periods): se abre directo en esa sección
    const wanted = useSearchParams().get("seccion") as SectionId | null
    useEffect(() => {
        if (!wanted || !SECTIONS.some((x) => x.id === wanted)) return
        const t = setTimeout(() => {
            setActive(wanted)
            sectionRefs.current[wanted]?.scrollIntoView({ block: "start" })
        }, 50)
        return () => clearTimeout(t)
    }, [wanted])

    const goTo = (id: SectionId) => {
        setActive(id)
        sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    const content: Record<SectionId, React.ReactNode> = {
        general: <GeneralSection clase={clase} />,
        periods: <PeriodsSection classId={classId} />,
        grading: <GradingSection classId={classId} />,
        attendance: <AttendanceSection clase={clase} />,
        delete: <DeleteSection clase={clase} />,
    }

    return (
        <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden px-6 py-5 md:flex-row md:gap-8">
            <nav aria-label="Secciones de configuración" className="flex shrink-0 gap-1 overflow-x-auto md:w-52 md:flex-col md:overflow-visible">
                {SECTIONS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => goTo(id)}
                        aria-current={active === id ? "true" : undefined}
                        className={cn(
                            "flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors",
                            active === id ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                    >
                        <Icon className="size-4" />
                        {label}
                    </button>
                ))}
            </nav>

            <div ref={scrollRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto scroll-smooth">
                <div className="mx-auto max-w-3xl divide-y divide-border pb-24">
                    {SECTIONS.map(({ id, label, description }) => (
                        <section
                            key={id}
                            id={`settings-${id}`}
                            ref={(el) => {
                                sectionRefs.current[id] = el
                            }}
                            className="scroll-mt-2 space-y-6 py-10 first:pt-0"
                        >
                            <header className="space-y-1">
                                <h2 className="text-lg font-semibold text-foreground">{label}</h2>
                                <p className="text-sm text-muted-foreground">{description}</p>
                            </header>
                            {content[id]}
                        </section>
                    ))}
                </div>
            </div>
        </div>
    )
}
