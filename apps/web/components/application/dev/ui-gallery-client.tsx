"use client"

import React, { useState } from "react"
import { useTheme } from "next-themes"
import { Users, BookOpen, CheckCircle2, AlertTriangle, Plus, Sun, Moon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { StatCard, StatGrid } from "@workspace/ui/components/stat-card"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { PageSkeleton } from "@workspace/ui/components/page-skeleton"
import { DataTableShell } from "@workspace/ui/components/data-table"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import { ListPageTemplate, SettingsSectionCard } from "@/components/application/layouts"
import { ShellGallerySection } from "./shell-gallery-section"

export function UiGalleryClient() {
    const { resolvedTheme, setTheme } = useTheme()
    const [tab, setTab] = useState<"all" | "active" | "draft">("all")
    const [search, setSearch] = useState("")
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [loadingPreview, setLoadingPreview] = useState(false)

    return (
        <ListPageTemplate
            title="Galería UI — Lenio Design System"
            description="Referencia viva de tokens semánticos OKLCH y componentes oficiales de @workspace/ui (solo disponible en desarrollo)."
            badge={<Badge variant="info">Desarrollo</Badge>}
            actions={
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                    className="gap-1.5"
                >
                    {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                    <span>{resolvedTheme === "dark" ? "Modo claro" : "Modo oscuro"}</span>
                </Button>
            }
            stats={
                <StatGrid columns={4}>
                    <StatCard label="Estudiantes" value={320} hint="Año lectivo vigente" icon={<Users />} isLoading={loadingPreview} />
                    <StatCard label="Asignaturas" value={14} hint="Plan de estudios" icon={<BookOpen />} tone="info" isLoading={loadingPreview} />
                    <StatCard label="Aprobación" value="94%" hint="Consolidado actual" icon={<CheckCircle2 />} tone="success" isLoading={loadingPreview} />
                    <StatCard label="Pendientes" value={3} hint="Por revisar" icon={<AlertTriangle />} tone="warning" isLoading={loadingPreview} />
                </StatGrid>
            }
        >
            <SettingsSectionCard
                title="Botones, Badges y Controles Segmentados"
                description="Variantes canónicas con tokens semánticos OKLCH."
                actions={
                    <Button variant="outline" size="sm" onClick={() => setLoadingPreview((v) => !v)}>
                        {loadingPreview ? "Ver datos" : "Simular carga"}
                    </Button>
                }
            >
                <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm">Primario</Button>
                    <Button size="sm" variant="secondary">Secundario</Button>
                    <Button size="sm" variant="outline">Contorno</Button>
                    <Button size="sm" variant="ghost">Fantasma</Button>
                    <Button size="sm" variant="destructive" onClick={() => setConfirmOpen(true)}>
                        Abrir ConfirmDialog
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="secondary">Secundario</Badge>
                    <Badge variant="outline">Contorno</Badge>
                    <Badge variant="success">Activo / Aprobado</Badge>
                    <Badge variant="warning">En planeación</Badge>
                    <Badge variant="info">Informativo</Badge>
                    <Badge variant="destructive">Error / Destructivo</Badge>
                </div>

                <SegmentedControl
                    value={tab}
                    onValueChange={setTab}
                    ariaLabel="Filtro de ejemplo"
                    options={[
                        { value: "all", label: "Todos", count: 12 },
                        { value: "active", label: "Activos", count: 9 },
                        { value: "draft", label: "Borradores", count: 3 },
                    ]}
                />
            </SettingsSectionCard>

            <SettingsSectionCard
                title="DataTableShell"
                description="Contenedor estándar de tabla con búsqueda, loading y empty state."
            >
                <DataTableShell
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Buscar en la tabla..."
                    isLoading={loadingPreview}
                    toolbarEnd={
                        <Button size="sm" className="gap-1.5">
                            <Plus className="size-4" />
                            <span>Nuevo registro</span>
                        </Button>
                    }
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-xs">Nombre</TableHead>
                                <TableHead className="text-xs">Área</TableHead>
                                <TableHead className="text-xs">Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell className="text-sm font-medium">Matemáticas 6°</TableCell>
                                <TableCell className="text-xs text-muted-foreground">Matemáticas</TableCell>
                                <TableCell><Badge variant="success">Activa</Badge></TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="text-sm font-medium">Ciencias Naturales 7°</TableCell>
                                <TableCell className="text-xs text-muted-foreground">Ciencias Naturales</TableCell>
                                <TableCell><Badge variant="warning">En planeación</Badge></TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </DataTableShell>
            </SettingsSectionCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <EmptyState
                    icon={<Users />}
                    title="Aún no hay elementos aquí"
                    description="Crea el primer registro para empezar a organizar tu espacio académico."
                    action={
                        <Button size="sm" className="gap-1.5">
                            <Plus className="size-4" />
                            <span>Crear primero</span>
                        </Button>
                    }
                />
                <ErrorState onRetry={() => setLoadingPreview(false)} />
            </div>

            <SettingsSectionCard title="PageSkeleton (preset grid)" description="Skeleton estándar para archivos loading.tsx.">
                <PageSkeleton variant="grid" statsCount={3} className="p-0" />
            </SettingsSectionCard>

            <ShellGallerySection />

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="¿Eliminar este elemento?"
                description="Esta acción es solo una demostración del diálogo estándar de confirmación."
                confirmLabel="Sí, eliminar"
                variant="destructive"
                onConfirm={() => setConfirmOpen(false)}
            />
        </ListPageTemplate>
    )
}

