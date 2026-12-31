"use client"

import React from "react"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams, useRouter } from "next/navigation"
import { RotateCcw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ACADEMIC_TABS, AcademicTabId } from "@/lib/academic-tabs"
import { Badge } from "@workspace/ui/components/badge"
import { PageHeader } from "@workspace/ui/components/page-header"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { useAcademicYearStore } from "@/store/academic-year-store"
import { StructureOffer } from "@/components/application/academic/structure/structure-offer"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useYearReadiness } from "@/hooks/academic/use-year-readiness"
import { pendingText, readinessTasks } from "@/lib/academic/year-readiness"

interface AcademicPageWrapperProps {
    tabId: AcademicTabId
    title?: React.ReactNode
    description?: React.ReactNode
    onBack?: () => void
    actions?: React.ReactNode
    badge?: React.ReactNode
    children: React.ReactNode
}

export function AcademicPageWrapper({
    tabId,
    title,
    description,
    onBack,
    actions,
    badge,
    children,
}: AcademicPageWrapperProps) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const router = useRouter()
    const params = useParams()
    const nanoId = (params?.nanoId as string) || ""
    const yearId = (params?.yearId as string) || ""
    const { years, activeYear, selectedYear, hasActiveYear, getYearById, isLoading: isYearLoading } = useAcademicYears()
    const currentYear = selectedYear ?? activeYear
    const { data: readiness } = useYearReadiness(currentYear)

    const wsTypeStr = String(activeWorkspace?.type ?? "").toLowerCase()
    const isInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (activeWorkspace?.type as unknown) === 2
    const meta = ACADEMIC_TABS.find((t) => t.id === tabId)

    const isDetailYear = tabId === "academic-years" && !!yearId
    const targetYear = isDetailYear ? getYearById(yearId) || years.find((y) => y.id === yearId) : undefined

    // Las páginas fijas o generales (datos institucionales, miembros y roles, estudiantes, niveles y grados, áreas, etc.)
    // son transversales a la institución y no muestran la insignia de año lectivo.
    const isYearSpecificTab =
        isDetailYear ||
        tabId === "subjects" ||
        tabId === "courses" ||
        tabId === "enrollments" ||
        tabId === "workload" ||
        tabId === "schedule" ||
        tabId === "report-cards" ||
        tabId === "year-closing"

    const resolvedTitle = title || (
        isDetailYear
            ? (targetYear ? `Año lectivo ${targetYear.name}` : isYearLoading ? <Skeleton className="h-6 w-44 rounded" /> : "Año lectivo")
            : (meta?.label || "Configuración Académica")
    )
    const resolvedDescription = description !== undefined ? description : (
        targetYear
            ? "Vigencia oficial y periodos evaluativos del ciclo escolar."
            : meta?.description
    )
    const resolvedOnBack = onBack || (isDetailYear ? () => router.push(nanoId ? `/w/${nanoId}/academic/academic-years` : `/w/${activeWorkspace?.nanoId || ""}/academic/academic-years`) : undefined)

    const resolvedBadge = badge !== undefined ? badge : (
        isDetailYear ? (
            targetYear ? (
                targetYear.isCurrentActive ? (
                    <Badge variant="success">Año activo</Badge>
                ) : targetYear.status === "active" ? (
                    <Badge variant="default">En curso</Badge>
                ) : targetYear.status === "planning" ? (
                    <Badge variant="warning" className="gap-1.5">
                        <span className="size-1.5 rounded-full bg-warning animate-pulse" />
                        En planeación
                    </Badge>
                ) : targetYear.status === "closed" ? (
                    <Badge variant="secondary">Cerrado</Badge>
                ) : (
                    <Badge variant="secondary">Archivado</Badge>
                )
            ) : isYearLoading ? (
                <Skeleton className="h-5 w-20 rounded" />
            ) : null
        ) : isYearSpecificTab ? (
            !currentYear ? (
                <Badge variant="outline" className="font-normal text-muted-foreground">
                    No hay año lectivo activo
                </Badge>
            ) : (
                <Badge
                    variant={
                        currentYear.isCurrentActive
                            ? "outline"
                            : currentYear.status === "planning"
                              ? "warning"
                              : "secondary"
                    }
                    className="font-normal gap-1.5"
                >
                    <span
                        className={cn(
                            "size-1.5 rounded-full shrink-0",
                            currentYear.isCurrentActive
                                ? "bg-success"
                                : currentYear.status === "closed"
                                  ? "bg-muted-foreground"
                                  : "bg-warning"
                        )}
                    />
                    <span>
                        Año lectivo: <strong className="font-semibold text-foreground ml-0.5">{currentYear.name}</strong>
                        {currentYear.isCurrentActive && (
                            <span className="ml-1.5 text-success">(Oficial)</span>
                        )}
                        {!currentYear.isCurrentActive && currentYear.status === "planning" && (
                            <span className="ml-1.5 text-warning">(En planeación)</span>
                        )}
                        {!currentYear.isCurrentActive && currentYear.status === "closed" && (
                            <span className="ml-1.5 text-muted-foreground">(Histórico)</span>
                        )}
                        {currentYear.currentPeriod ? (
                            <span className="text-muted-foreground ml-1">· {currentYear.currentPeriod.name}</span>
                        ) : (currentYear.temporality?.periods?.length ?? 0) === 0 ? (
                            <span className="text-muted-foreground ml-1">· Sin periodos definidos</span>
                        ) : (
                            <span className="text-muted-foreground ml-1">· Sin periodo activo</span>
                        )}
                    </span>
                </Badge>
            )
        ) : null
    )

    if (!isInstitutional && activeWorkspace) {
        return (
            <div className="flex-1 p-8 flex items-center justify-center">
                <div className="border border-border bg-card rounded-lg p-8 text-center max-w-md space-y-4">
                    <h3 className="text-base font-semibold text-foreground">Módulo Institucional</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        Esta configuración pedagógica y académica está disponible exclusivamente para colegios e instituciones educativas.
                    </p>
                    <Button
                        size="sm"
                        onClick={() => router.push(nanoId ? `/w/${nanoId}` : "/")}
                        className="text-xs"
                    >
                        Volver al inicio
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex-1 overflow-y-auto min-h-0">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-11 pb-6 sm:pb-8 space-y-6">

                {/* Header de la sección */}
                <PageHeader
                    title={resolvedTitle}
                    description={resolvedDescription}
                    badge={resolvedBadge}
                    actions={actions}
                    onBack={resolvedOnBack}
                    backLabel="Volver a años lectivos"
                />

                {/* Contenido de la ruta */}
                <div className="space-y-6 animate-in fade-in-50">
                    <StructureOffer />
                    {!hasActiveYear && isYearSpecificTab && !isDetailYear && (
                        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 text-muted-foreground min-w-0">
                                <span className="size-2 rounded-full bg-warning shrink-0" />
                                {currentYear?.status === "planning" ? (
                                    <span>
                                        <strong className="text-foreground font-medium">El año lectivo {currentYear.name} está en planeación.</strong>{" "}
                                        {readiness ? pendingText(readinessTasks(readiness)) : "Organiza el colegio con calma e inícialo cuando esté listo."}
                                    </span>
                                ) : (
                                    <span>
                                        <strong className="text-foreground font-medium">No hay año lectivo activo.</strong> Es necesario crear y activar un año lectivo para gestionar esta configuración académica.
                                    </span>
                                )}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push(nanoId ? `/w/${nanoId}/academic/academic-years${readiness ? `/${currentYear?.id}` : ""}` : `/w/${activeWorkspace?.nanoId || ""}/academic/academic-years`)}
                                className="shrink-0 w-fit"
                            >
                                {readiness ? "Ver qué falta" : currentYear?.status === "planning" ? "Ver el año lectivo" : "Configurar año lectivo"}
                            </Button>
                        </div>
                    )}

                    {hasActiveYear && currentYear && !currentYear.isCurrentActive && isYearSpecificTab && (
                        <div className="rounded-lg border border-warning/30 bg-warning-subtle px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 text-foreground min-w-0">
                                <span className="size-2 rounded-full bg-warning shrink-0" />
                                <span>
                                    Estás consultando el año lectivo <strong className="font-semibold">{currentYear.name}</strong> ({currentYear.status === "closed" ? "Histórico · Modo consulta" : "En planeación"}). La información corresponde exclusivamente a este ciclo.
                                </span>
                            </div>
                            {activeYear && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => useAcademicYearStore.getState().setSelectedYearId(activeYear.id)}
                                    className="shrink-0 w-fit gap-1.5"
                                >
                                    <RotateCcw className="size-3.5" />
                                    <span>Volver a {activeYear.name} (Oficial activo)</span>
                                </Button>
                            )}
                        </div>
                    )}

                    {children}
                </div>
            </div>
        </div>
    )
}
