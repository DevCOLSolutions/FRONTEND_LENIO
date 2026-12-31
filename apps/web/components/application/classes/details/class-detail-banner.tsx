"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, BarChart3, Check, ChevronDown, Copy, Link2, UserPlus } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Clase } from "@/types/classes"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useToday } from "@/hooks/use-today"
import { formatPeriodDate, getPeriodStatus } from "@/lib/current-period"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "../../workspace/workspace-icons"
import { ClassDetailTabs } from "./class-detail-tabs"

interface ClassDetailBannerProps {
    clase: Clase
}

/** Encabezado de la clase: volver, identidad (color, ícono, nombre y datos) y pestañas de secciones. */
export function ClassDetailBanner({ clase }: ClassDetailBannerProps) {
    const params = useParams<{ nanoId: string; claseId: string }>()
    const { data: estudiantes } = useEstudiantes(clase.id)
    const { data: gradingSetup } = useClassGradingSetup(clase.id)
    const today = useToday()
    const periodStatus = getPeriodStatus(gradingSetup?.academicPeriods, today)
    const [copied, setCopied] = useState<"code" | "link" | null>(null)

    const workspaceId = params?.nanoId ?? clase.workspaceId
    const claseId = params?.claseId ?? clase.nanoId ?? clase.id
    const studentCount = estudiantes?.items?.length ?? clase.estudiantesCount
    const basePath = `/w/${workspaceId}/classes/${claseId}`
    const color = lenioPalette.find((c) => c.id === clase.paletteId || c.hex === clase.colorHex)
    const bgColor = color?.hex ?? clase.colorHex ?? lenioPalette[0]?.hex
    const isActive = clase.estado === "activa"
    const consulting = clase.canEdit === false

    const inviteLink = clase.codigo ? `https://lenio.com.co/join/${clase.codigo}` : null

    function copy(kind: "code" | "link", value: string) {
        navigator.clipboard.writeText(value)
        setCopied(kind)
        setTimeout(() => setCopied(null), 2000)
    }

    const details = [clase.area, clase.subject, clase.grado, clase.año ? String(clase.año) : null, clase.lugar]
        .filter((item, index, all): item is string => Boolean(item) && all.indexOf(item) === index)

    return (
        <header className="@container relative isolate shrink-0 border-b border-border bg-card">
            {/* Difuminado superior, el mismo de los modales pero con el color de la clase. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full overflow-hidden">
                <div
                    className="absolute -top-24 -left-10 h-48 w-72 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: bgColor }}
                />
                <div
                    className="absolute -top-28 left-1/3 h-44 w-72 rounded-full opacity-15 blur-3xl"
                    style={{ backgroundColor: bgColor }}
                />
                <div
                    className="absolute -top-24 -right-10 h-48 w-72 rounded-full opacity-25 blur-3xl"
                    style={{ backgroundColor: bgColor }}
                />
            </div>

            <div className="space-y-4 px-4 pt-4 sm:px-6">
                <Button asChild variant="ghost" className="-ml-3 h-10 gap-2 px-3 text-sm text-muted-foreground">
                    <Link href={`/w/${workspaceId}/classes`}>
                        <ArrowLeft className="size-4" />
                        Volver a clases
                    </Link>
                </Button>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
                    <Link
                        href={basePath}
                        aria-label={`Ir al tablón de ${clase.nombre}`}
                        className="flex min-w-0 flex-1 basis-full items-center gap-5 @5xl:basis-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span
                            className="flex size-16 shrink-0 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: bgColor }}
                            aria-hidden="true"
                        >
                            <WorkspaceIcon iconId={clase.iconId} size={30} />
                        </span>
                        <span className="min-w-0 space-y-1">
                            <span className="flex flex-wrap items-center gap-3">
                                <span className="truncate font-heading text-2xl font-semibold tracking-tight text-foreground">
                                    {clase.nombre}
                                </span>
                                <Badge variant={isActive ? "success" : "secondary"}>
                                    {isActive ? "Activa" : "Archivada"}
                                </Badge>
                                {isActive && periodStatus.kind === "current" && <Badge variant="info">{periodStatus.period.name} · en curso</Badge>}
                                {isActive && periodStatus.kind === "between" && (
                                    <Badge variant="secondary" title={`${periodStatus.next.name} inicia el ${periodStatus.next.startDate ? formatPeriodDate(periodStatus.next.startDate) : ""}`}>Entre periodos</Badge>
                                )}
                            </span>
                            {details.length > 0 && (
                                <span className="block truncate text-sm text-muted-foreground">
                                    {details.join(" · ")}
                                </span>
                            )}
                        </span>
                    </Link>

                    <div className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 @5xl:w-auto @5xl:flex-col @5xl:items-stretch">
                        <Button
                            asChild
                            className="h-10 gap-2 px-4 text-sm font-medium text-white shadow-xs hover:opacity-90"
                            style={{ backgroundColor: bgColor }}
                        >
                            <Link href={`${basePath}/evaluations`}>
                                <BarChart3 className="size-4" />
                                Planilla de notas
                            </Link>
                        </Button>

                        {clase.codigo && !consulting && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button type="button" variant="outline" className="h-10 gap-2 bg-card px-4 text-sm">
                                        <UserPlus className="size-4" />
                                        Invitar
                                        <ChevronDown className="size-4 text-muted-foreground" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel className="font-normal text-muted-foreground">
                                        Invita a tus estudiantes
                                    </DropdownMenuLabel>
                                    <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy("code", clase.codigo ?? "") }}>
                                        {copied === "code" ? <Check className="size-4" /> : <Copy className="size-4" />}
                                        <span className="flex flex-col">
                                            <span>{copied === "code" ? "Código copiado" : "Copiar código"}</span>
                                            <span className="text-xs text-muted-foreground">{clase.codigo}</span>
                                        </span>
                                    </DropdownMenuItem>
                                    {inviteLink && (
                                        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy("link", inviteLink) }}>
                                            {copied === "link" ? <Check className="size-4" /> : <Link2 className="size-4" />}
                                            {copied === "link" ? "Enlace copiado" : "Copiar enlace"}
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                <ClassDetailTabs basePath={basePath} studentCount={studentCount} consulting={consulting} />
            </div>
        </header>
    )
}
