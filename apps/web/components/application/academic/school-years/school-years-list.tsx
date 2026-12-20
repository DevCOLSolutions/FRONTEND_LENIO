"use client"

import { useParams } from "next/navigation"
import { useRouter } from "next/navigation"
import { LayoutGrid, List, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListEmptyState, ListPageTemplate } from "@/components/application/layouts"
import { CalendarYearIcon } from "@/components/application/icons/calendar-year-icon"
import { CreateAcademicYearPopover } from "@/components/application/academic/create-academic-year-popover"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { formatDateRange } from "@/lib/dateFormat"
import { useSchoolYearsViewStore, type SchoolYearsView } from "@/store/school-years-view-store"
import type { AcademicYear } from "@/types/academic-year"
import { cn } from "@workspace/ui/lib/utils"
import { schoolYearShortLabel } from "@/lib/academic/onboarding-school-year"
import { SchoolYearCard } from "./school-year-card"
import { YearStatusBadge } from "./school-year-status"
import { YearActionsMenu } from "./year-actions-menu"

const VIEW_OPTIONS: { value: SchoolYearsView; label: string; icon: typeof List }[] = [
    { value: "list", label: "Ver como lista", icon: List },
    { value: "grid", label: "Ver como tarjetas", icon: LayoutGrid },
]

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
                Crear
            </Button>
        </CreateAcademicYearPopover>
    )

    return (
        <ListPageTemplate
            title="Años escolares"
            description="Los años escolares de tu espacio de trabajo. Entra a uno para ver su detalle."
            actions={
                <div className="flex items-center gap-2">
                    {createButton}
                    <div role="group" aria-label="Vista de los años escolares" className="flex h-10 items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
                        {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
                            <Button
                                key={value}
                                type="button"
                                variant="ghost"
                                className={cn("size-8", view === value ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary" : "text-muted-foreground")}
                                aria-label={label}
                                aria-pressed={view === value}
                                title={label}
                                onClick={() => setView(value)}
                            >
                                <Icon className="size-4" />
                            </Button>
                        ))}
                    </div>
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
                        <SchoolYearCard key={year.id} year={year} href={`/w/${nanoId}/school-years/${year.id}`} />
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
                                return (
                                    <TableRow
                                        key={year.id}
                                        onClick={() => router.push(`/w/${nanoId}/school-years/${year.id}`)}
                                        className="cursor-pointer"
                                    >
                                        <TableCell className="py-4 pl-5 font-medium text-foreground">
                                            <span className="flex items-center gap-3">
                                                <span
                                                    className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-foreground px-1 text-[10px] leading-none font-bold"
                                                    aria-hidden="true"
                                                >
                                                    {schoolYearShortLabel(year.name, year.yearNumber)}
                                                </span>
                                                {year.name}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : "–"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{year.classesCount ?? 0}</TableCell>
                                        <TableCell>
                                            <YearStatusBadge year={year} />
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
