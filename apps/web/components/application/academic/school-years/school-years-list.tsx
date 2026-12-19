"use client"

import { useParams } from "next/navigation"
import { useRouter } from "next/navigation"
import { LayoutGrid, List, Plus } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListEmptyState, ListPageTemplate } from "@/components/application/layouts"
import { CalendarYearIcon } from "@/components/application/icons/calendar-year-icon"
import { CreateAcademicYearPopover } from "@/components/application/academic/create-academic-year-popover"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { formatDateRange } from "@/lib/dateFormat"
import { useSchoolYearsViewStore, type SchoolYearsView } from "@/store/school-years-view-store"
import type { AcademicYear } from "@/types/academic-year"
import { SchoolYearCard } from "./school-year-card"
import { YearActionsMenu } from "./year-actions-menu"

type BadgeVariant = "success" | "secondary" | "outline"

export function yearStatus(year: AcademicYear): { label: string; variant: BadgeVariant } {
    if (year.isCurrentActive || year.status === "active") return { label: "Actual", variant: "success" }
    if (year.status === "planning") return { label: "En planeación", variant: "outline" }
    if (year.status === "archived") return { label: "Archivado", variant: "secondary" }
    return { label: "Cerrado", variant: "secondary" }
}

function plural(count: number, one: string, many: string) {
    return count === 1 ? `1 ${one}` : `${count} ${many}`
}

/** Lista de años escolares del espacio: el actual primero, luego del más reciente al más antiguo. */
export function SchoolYearsList() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const { years, isLoading } = useAcademicYears()
    const view = useSchoolYearsViewStore((state) => state.view)
    const setView = useSchoolYearsViewStore((state) => state.setView)

    const sorted = [...years].sort((a, b) => {
        const aCurrent = a.isCurrentActive || a.status === "active"
        const bCurrent = b.isCurrentActive || b.status === "active"
        if (aCurrent !== bCurrent) return aCurrent ? -1 : 1
        return b.yearNumber - a.yearNumber
    })

    const createButton = (
        <CreateAcademicYearPopover align="end" side="bottom">
            <Button className="h-10 gap-2 px-4 text-sm">
                <Plus className="size-4" />
                Nuevo año escolar
            </Button>
        </CreateAcademicYearPopover>
    )

    return (
        <ListPageTemplate
            title="Años escolares"
            description="Los años escolares de tu espacio de trabajo. Entra a uno para ver su detalle."
            actions={
                <div className="flex items-center gap-3">
                    <SegmentedControl<SchoolYearsView>
                        value={view}
                        onValueChange={setView}
                        ariaLabel="Vista de los años escolares"
                        options={[
                            { value: "list", label: <span className="flex items-center gap-1.5"><List className="size-3.5" aria-hidden="true" />Lista</span> },
                            { value: "grid", label: <span className="flex items-center gap-1.5"><LayoutGrid className="size-3.5" aria-hidden="true" />Tarjetas</span> },
                        ]}
                    />
                    {createButton}
                </div>
            }
        >
            {isLoading ? (
                <div className="space-y-3">
                    {[0, 1].map((i) => (
                        <Skeleton key={i} className="h-20 w-full rounded-lg" />
                    ))}
                </div>
            ) : sorted.length === 0 ? (
                <ListEmptyState
                    illustration={<CalendarYearIcon />}
                    title="Aún no tienes años escolares"
                    description="Crea el primero para organizar tus periodos y tus clases."
                    action={createButton}
                />
            ) : view === "grid" ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {sorted.map((year) => (
                        <SchoolYearCard key={year.id} year={year} href={`/w/${nanoId}/school-years/${year.id}`} status={yearStatus(year)} />
                    ))}
                </div>
            ) : (
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-5">Año escolar</TableHead>
                                <TableHead>Fechas</TableHead>
                                <TableHead>Clases</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="w-16 pr-3"><span className="sr-only">Acciones</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sorted.map((year) => {
                                const status = yearStatus(year)
                                return (
                                    <TableRow
                                        key={year.id}
                                        onClick={() => router.push(`/w/${nanoId}/school-years/${year.id}`)}
                                        className="cursor-pointer"
                                    >
                                        <TableCell className="py-4 pl-5 font-medium text-foreground">{year.name}</TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : "–"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{year.classesCount ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={status.variant}>{status.label}</Badge>
                                        </TableCell>
                                        <TableCell className="pr-3 text-right">
                                            <YearActionsMenu year={year} />
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}
        </ListPageTemplate>
    )
}
