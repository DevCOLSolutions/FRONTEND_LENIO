"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, ChevronRight } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListEmptyState, ListPageTemplate } from "@/components/application/layouts"
import { PencilCaseIcon } from "@/components/application/icons/pencil-case-icon"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useClases } from "@/hooks/classes/use-clases"
import { formatDateRange } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { yearStatus } from "./school-years-list"
import { YearActionsMenu } from "./year-actions-menu"

/** Detalle de un año escolar dentro del espacio: sus periodos y las clases que tiene. */
export function SchoolYearDetail({ yearId }: { yearId: string }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const { years, isLoading } = useAcademicYears()
    const year = years.find((y) => y.id === yearId)
    const { data: classesData, isLoading: isLoadingClasses } = useClases({ academicYearPublicId: year?.id, includeArchived: true, enabled: Boolean(year) })

    const back = (
        <Link
            href={`/w/${nanoId}/school-years`}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
            <ArrowLeft className="size-4" />
            Años escolares
        </Link>
    )

    if (isLoading) {
        return (
            <ListPageTemplate title="Año escolar">
                <Skeleton className="h-40 w-full rounded-lg" />
            </ListPageTemplate>
        )
    }

    if (!year) {
        return (
            <ListPageTemplate title="Año escolar" banner={back}>
                <ListEmptyState
                    illustration={<PencilCaseIcon />}
                    title="No encontramos este año escolar"
                    description="Puede que haya sido eliminado. Vuelve a la lista para elegir otro."
                />
            </ListPageTemplate>
        )
    }

    const status = yearStatus(year)
    const classes = classesData?.items ?? []

    const details = [
        year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : null,
        isLoadingClasses ? null : classes.length === 1 ? "1 clase" : `${classes.length} clases`,
    ].filter(Boolean)

    return (
        <div className="flex-1 overflow-y-auto">
            <header className="bg-card">
                <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:px-6">
                    <Button asChild variant="ghost" className="-ml-3 h-10 gap-2 px-3 text-sm text-muted-foreground">
                        <Link href={`/w/${nanoId}/school-years`}>
                            <ArrowLeft className="size-4" />
                            Volver a años escolares
                        </Link>
                    </Button>
                    <div className="flex items-center gap-5 pb-2">
                        <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="truncate font-heading text-2xl font-semibold tracking-tight text-foreground">{year.name}</h1>
                                <Badge variant={status.variant}>{status.label}</Badge>
                            </div>
                            <p className="truncate text-sm text-muted-foreground">{details.join(" · ")}</p>
                        </div>
                        <div className="ml-auto shrink-0">
                            <YearActionsMenu year={year} onDeleted={() => router.push(`/w/${nanoId}/school-years`)} />
                        </div>
                    </div>
                </div>
            </header>
            <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-foreground">Clases</h2>
                {isLoadingClasses ? (
                    <Skeleton className="h-20 w-full rounded-lg" />
                ) : classes.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
                        No hay clases en este año.
                    </p>
                ) : (
                    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                        {classes.map((clase) => {
                            const id = clase.nanoId || clase.id
                            const color = lenioPalette.find((c) => c.id === clase.paletteId || c.hex === clase.colorHex)
                            return (
                                <li key={id}>
                                    <Link
                                        href={`/w/${nanoId}/classes/${id}`}
                                        className="flex items-center gap-4 p-4 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span
                                            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white"
                                            style={{ backgroundColor: color?.hex ?? clase.colorHex ?? lenioPalette[0]?.hex }}
                                            aria-hidden="true"
                                        >
                                            <WorkspaceIcon iconId={clase.iconId} size={18} />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-medium text-foreground">{clase.nombre}</span>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {[clase.area, clase.grado].filter(Boolean).join(" · ")}
                                            </span>
                                        </span>
                                        {clase.estado !== "activa" && <Badge variant="secondary">Archivada</Badge>}
                                        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
            </div>
        </div>
    )
}
