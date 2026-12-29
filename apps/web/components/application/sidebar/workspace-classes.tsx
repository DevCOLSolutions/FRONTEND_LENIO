"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, BookOpen, ChevronDown, Plus } from "lucide-react"
import { CalendarYearIcon } from "@/components/application/icons/calendar-year-icon"
import { PencilCaseIcon } from "@/components/application/icons/pencil-case-icon"
import { Button } from "@workspace/ui/components/button"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import { ContextPanelItem } from "@workspace/ui/components/context-panel"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useClases } from "@/hooks/classes/use-clases"
import { useAcademicYearNavigation } from "@/hooks/academic/use-academic-year-navigation"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { NewClassTrigger } from "@/components/application/classes/new-class-trigger"
import { useWorkspaceNav, type NavLink } from "./workspace-nav"

interface ClassesSectionProps {
    link: NavLink
    /** Año con el que se trabaja; `null` si el espacio institucional no tiene año activo. */
    yearId: string | null
    yearLabel: string
    /** Nombre completo del año, para frases (la etiqueta corta es solo para el encabezado). */
    yearName: string
    /** `true` si ese año es el activo del espacio. */
    isCurrentYear?: boolean
    /** `true` si el año aún está en planeación: en un espacio personal se activa solo con su primera clase. */
    isPlanningYear?: boolean
    isYearLoading?: boolean
}

/** Un colegio puede tener cientos de clases: aquí van unas pocas y el resto en «Ver todas las clases». */
const MAX_SCHOOL_CLASSES = 8

function ClassesSection({ link, yearId, yearLabel, yearName, isCurrentYear, isPlanningYear, isYearLoading }: ClassesSectionProps) {
    const [open, setOpen] = useState(true)
    const pathname = usePathname()
    const { nanoId } = useWorkspaceNav()
    const isInstitutional = useIsInstitutionalWorkspace()
    const { data, isLoading: isClassesLoading } = useClases({ academicYearPublicId: yearId ?? undefined, enabled: Boolean(yearId) })

    const classes = yearId
        ? (data?.items ?? []).filter((c) => c.estado === "activa")
        : []
    const isLoading = isYearLoading || isClassesLoading

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <div className="flex items-center gap-1">
                <CollapsibleTrigger
                    className={cn(
                        "group flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground outline-none transition-colors",
                        "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                        link.active && "font-medium text-foreground"
                    )}
                >
                    <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{link.label}</span>
                    {isLoading ? (
                        <Skeleton className="ml-auto h-3.5 w-10 rounded" />
                    ) : (
                        <Tooltip open={isCurrentYear ? undefined : false}>
                            <TooltipTrigger asChild>
                                <span className="nav-label ml-auto text-xs">{yearLabel}</span>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-64">
                                Año actual. Solo puedes tener un año activo a la vez.
                            </TooltipContent>
                        </Tooltip>
                    )}
                    <ChevronDown
                        className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                        aria-hidden="true"
                    />
                </CollapsibleTrigger>
                {!isLoading && classes.length > 0 && (
                    <NewClassTrigger>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Crear clase"
                            title="Crear clase"
                            className="shrink-0 text-muted-foreground"
                        >
                            <Plus className="size-4" />
                        </Button>
                    </NewClassTrigger>
                )}
            </div>

            <CollapsibleContent>
                <div className="mt-0.5 ml-4 flex flex-col gap-1 border-l border-border pl-2">
                    {isLoading ? (
                        <>
                            <Skeleton className="h-8 w-full rounded-lg" />
                            <Skeleton className="h-8 w-full rounded-lg" />
                        </>
                    ) : !yearId ? (
                        <NewClassTrigger>
                        <button
                            type="button"
                            className="mt-1 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <CalendarYearIcon className="size-14 shrink-0" />
                            <span className="min-w-0">
                                <span className="block text-sm font-medium text-foreground">Crea tu año escolar</span>
                                <span className="nav-label block text-xs">Es el primer paso para crear clases</span>
                            </span>
                        </button>
                        </NewClassTrigger>
                    ) : (
                        <>
                            {classes.length === 0 && (
                                <NewClassTrigger>
                                <button
                                    type="button"
                                    className="mt-1 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    <PencilCaseIcon className="size-14 shrink-0" />
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium text-foreground">Agrega tu primera clase</span>
                                        <span className="nav-label block text-xs">{isPlanningYear && !isInstitutional ? `Con tu primera clase se activa ${yearName}` : `Crea una clase para ${yearName}`}</span>
                                    </span>
                                </button>
                                </NewClassTrigger>
                            )}
                            {(isInstitutional ? classes.slice(0, MAX_SCHOOL_CLASSES) : classes).map((clase) => {
                                const claseId = clase.nanoId || clase.id
                                const color = lenioPalette.find((c) => c.id === clase.paletteId || c.hex === clase.colorHex)
                                const bg = color?.hex ?? clase.colorHex ?? lenioPalette[0]?.hex
                                return (
                                    <ContextPanelItem
                                        key={claseId}
                                        label={clase.nombre}
                                        leading={
                                            <span
                                                className="flex size-6 shrink-0 items-center justify-center rounded-md text-white"
                                                style={{ backgroundColor: bg }}
                                                aria-hidden="true"
                                            >
                                                <WorkspaceIcon iconId={clase.iconId} size={14} />
                                            </span>
                                        }
                                        href={nanoId ? `/w/${nanoId}/classes/${claseId}` : "#"}
                                        active={pathname.includes(`/classes/${claseId}`)}
                                        linkComponent={Link}
                                    />
                                )
                            })}
                        </>
                    )}
                    {!isLoading && classes.length > 0 && (
                        <ContextPanelItem
                            label="Ver todas las clases"
                            href={link.href}
                            active={pathname === link.href || pathname === `${link.href}/`}
                            icon={ArrowRight}
                            linkComponent={Link}
                        />
                    )}
                </div>
            </CollapsibleContent>
        </Collapsible>
    )
}

/** Año escolar registrado con el que se está trabajando (aplica a espacios personales e institucionales). */
export function WorkspaceClasses({ link }: { link: NavLink }) {
    const { viewingYear, years, isLoading } = useAcademicYearNavigation()
    // Sin año activo, se trabaja con el año en planeación más reciente: con su primera clase se activa.
    const workingYear =
        viewingYear ?? [...years].filter((y) => y.status === "planning").sort((a, b) => b.yearNumber - a.yearNumber)[0] ?? null

    return (
        <ClassesSection
            link={link}
            yearId={workingYear?.id ?? null}
            yearLabel={workingYear?.name ?? "Sin año escolar activo"}
            yearName={workingYear?.name ?? "Sin año escolar activo"}
            isCurrentYear={Boolean(workingYear?.isCurrentActive)}
            isPlanningYear={workingYear?.status === "planning" && !workingYear.isCurrentActive}
            isYearLoading={isLoading}
        />
    )
}
