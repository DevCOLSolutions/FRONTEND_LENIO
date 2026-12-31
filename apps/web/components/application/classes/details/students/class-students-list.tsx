import React, { useState, useMemo, useEffect } from "react"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { EllipsisIcon, Plus, Check, Trash2, X, Eye, Pencil, Settings2, ArrowRightLeft, Copy, UserMinus, UserCheck } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { DesempenoAcademico, Estudiante, getStudentStatusInfo } from "@/types/student"
import { desempenoConfig, sinNotasConfig } from "./student-performance-config"
import ClassStudentsDetailStudent from "./class-students-detail-student"
import { EditStudentModal } from "./edit-student-modal"
import { RemoveStudentsDialog } from "./remove-students-dialog"
import { hasLeft, isWithdrawn } from "@/lib/student-active"
import { transferPeriodName } from "@/lib/transfer-period"
import { ReactivateStudentsDialog } from "./reactivate-students-dialog"
import { WithdrawStudentsDialog } from "./withdraw-students-dialog"
import type { AcademicPeriodOption } from "./class-students-filters"
import { studentNotices } from "@/lib/student-notices"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { TransferStudentsDialog } from "./transfer-students-dialog"
import { StudentAvatar } from "./student-avatar"
import { getStudentPhotoSource } from "@/hooks/classes/use-student-photo"
import { useModalStore } from "@/store/modal-store"
import { useBulkRemoveStudentsFromClass } from "@/hooks/classes/use-remove-student-from-class"
import { useIsConsultingClass } from "@/store/class-store"

export { desempenoConfig }

interface ClassStudentsListProps {
    items: Estudiante[]
    className: string
    claseId?: string
    periodName?: string
    hasActiveFilters?: boolean
    onResetFilters?: () => void
    /** Para decir en qué periodo salió quien ya no está. */
    periods?: AcademicPeriodOption[]
}

// Anchos de las columnas de datos: la cabecera y las filas comparten los mismos para quedar alineadas
const COL_CODE = "w-28"
const COL_GRADE = "w-16 text-right"
const COL_PERFORMANCE = "w-28"
const COL_ATTENDANCE = "w-32"
const COL_STATUS = "w-20"
const COL_EMAIL = "w-56"

// Columnas opcionales: el usuario decide cuáles ver desde el ícono de ajustes de la cabecera
type ColumnKey = "code" | "grade" | "performance" | "attendance" | "status" | "email"

const COLUMN_OPTIONS: { key: ColumnKey; label: string }[] = [
    { key: "email", label: "Correo" },
    { key: "code", label: "Código" },
    { key: "grade", label: "Nota" },
    { key: "performance", label: "Desempeño" },
    { key: "attendance", label: "Asistencia" },
    { key: "status", label: "Estado" },
]

const DEFAULT_COLUMNS: Record<ColumnKey, boolean> = {
    code: false,
    grade: true,
    performance: true,
    attendance: true,
    status: true,
    email: false,
}

const COLUMNS_STORAGE_KEY = "lenio:class-students:columns"

export function ClassStudentsList({
    items,
    className,
    claseId,
    periodName,
    hasActiveFilters = false,
    onResetFilters,
    periods = [],
}: ClassStudentsListProps) {
    const open = useModalStore((s) => s.open)
    const [columns, setColumns] = useState<Record<ColumnKey, boolean>>(DEFAULT_COLUMNS)
    const [columnsLoaded, setColumnsLoaded] = useState(false)
    // El código es de la numeración del colegio: en un espacio personal no se muestra
    const isInstitutional = useIsInstitutionalWorkspace()
    const showCode = isInstitutional && columns.code

    // La preferencia de columnas se recuerda en este navegador
    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(COLUMNS_STORAGE_KEY)
            if (saved) setColumns({ ...DEFAULT_COLUMNS, ...JSON.parse(saved) })
        } catch {
            // preferencia corrupta o sin acceso al almacenamiento: se usan las columnas por defecto
        }
        setColumnsLoaded(true)
    }, [])

    useEffect(() => {
        if (!columnsLoaded) return
        try {
            window.localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columns))
        } catch {
            // sin acceso al almacenamiento: la preferencia vale solo para esta sesión
        }
    }, [columns, columnsLoaded])

    const copyEmail = async (email: string) => {
        try {
            await navigator.clipboard.writeText(email)
            studentNotices.emailCopied(email)
        } catch {
            studentNotices.emailCopyFailed()
        }
    }

    const isConsulting = useIsConsultingClass()

    const toggleColumn = (key: ColumnKey, visible: boolean) =>
        setColumns((prev) => ({ ...prev, [key]: visible }))

    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
    const [fallbackStudent, setFallbackStudent] = useState<Estudiante | null>(null)

    // El estudiante activo se sincroniza reactivamente con la caché de items de TanStack Query
    const activeStudent = useMemo(() => {
        if (!selectedStudentId) return null
        return (
            items.find((s) => (s.id || s.studentId || s.nanoId) === selectedStudentId) ||
            fallbackStudent
        )
    }, [items, selectedStudentId, fallbackStudent])

    const [editingStudent, setEditingStudent] = useState<Estudiante | null>(null)
    const [isConfirmingBatchDelete, setIsConfirmingBatchDelete] = useState(false)
    const [isTransferOpen, setIsTransferOpen] = useState(false)
    // Foto de a quiénes se va a trasladar: no cambia cuando la lista se actualiza
    const [moving, setMoving] = useState<Estudiante[]>([])
    // Foto de a quiénes se va a sacar: no cambia mientras el diálogo se cierra.
    const [removing, setRemoving] = useState<{ id: string; name: string; hasHistory?: boolean }[]>([])
    const bulkRemoveMutation = useBulkRemoveStudentsFromClass(claseId)
    const [reactivating, setReactivating] = useState<{ id: string; name: string }[]>([])
    const [isReactivateOpen, setIsReactivateOpen] = useState(false)
    const [withdrawing, setWithdrawing] = useState<{ id: string; name: string; hasHistory?: boolean }[]>([])
    const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)

    const allIds = useMemo(
        () => items.map((s, idx) => s.id || s.studentId || s.nanoId || String(idx)),
        [items]
    )

    const selected = items.filter((s, idx) => selectedIds.has(s.id || s.studentId || s.nanoId || String(idx)))
    const selectedActive = selected.filter((s) => !hasLeft(s))
    const selectedWithdrawn = selected.filter(isWithdrawn)
    // Eliminar es para quien no dejó rastro en la clase o para quien ya salió de ella
    const canRemoveSelected = selected.length > 0 && selected.every((s) => !s.hasHistory || hasLeft(s))
    const asTarget = (s: Estudiante) => ({ id: s.id || s.studentId || s.nanoId || "", name: `${s.nombre} ${s.apellido}`, hasHistory: s.hasHistory })

    const isAllSelected = items.length > 0 && allIds.every((id) => selectedIds.has(id))

    const toggleSelectStudent = (id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const clearSelection = () => {
        setSelectedIds(new Set())
        setIsConfirmingBatchDelete(false)
    }

    const handleBulkRemove = async () => {
        const ids = Array.from(selectedIds)
        if (ids.length === 0) return

        try {
            await bulkRemoveMutation.mutateAsync({ studentIds: ids, deleteHistory: removing.some((s) => s.hasHistory) })
            clearSelection()
            setIsConfirmingBatchDelete(false)
        } catch {
            // El aviso de error lo pone el hook
        }
    }

    if (items.length === 0) {
        if (hasActiveFilters) {
            return (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
                    <p className="text-sm font-medium text-foreground">No se encontraron estudiantes</p>
                    <p className="max-w-sm text-xs text-muted-foreground">
                        No hay estudiantes que coincidan con la búsqueda o los filtros seleccionados.
                    </p>
                    {onResetFilters && (
                        <Button variant="outline" onClick={onResetFilters} className="mt-2">
                            <X className="size-4" />
                            Limpiar filtros
                        </Button>
                    )}
                </div>
            )
        }

        return (
            <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
                <p className="text-sm font-medium text-foreground">Aquí no queda nadie</p>
                <p className="text-xs text-muted-foreground">
                    Agrega estudiantes, o mira en Filtros a los retirados y trasladados
                </p>
                {!isConsulting && <Button
                    className="mt-2"
                    onClick={() => open("add-student-class", { className, claseId })}
                >
                    <Plus className="size-4" />
                    Agregar estudiantes
                </Button>}
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {selectedIds.size > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm animate-in fade-in-50 duration-200">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={clearSelection}>
                            <X className="size-4" />
                            Deseleccionar
                        </Button>
                        {!isAllSelected && (
                            <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set(allIds))}>
                                Seleccionar todos
                            </Button>
                        )}
                        <span className="font-medium text-foreground">
                            {selectedIds.size} de {items.length} {items.length === 1 ? "seleccionado" : "seleccionados"}
                        </span>
                    </div>
                        <div className="flex items-center gap-2">
                            {selectedActive.length > 0 && (
                                <>
                                    <Button variant="outline" size="sm" onClick={() => {
                                            setMoving(selectedActive)
                                            setIsTransferOpen(true)
                                        }}>
                                        <ArrowRightLeft className="size-4" />
                                        Trasladar
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => {
                                            setWithdrawing(selectedActive.map(asTarget))
                                            setIsWithdrawOpen(true)
                                        }}>
                                        <UserMinus className="size-4" />
                                        Retirar{selectedActive.length > 1 ? ` (${selectedActive.length})` : ""}
                                    </Button>
                                </>
                            )}
                            {selectedWithdrawn.length > 0 && (
                                <Button variant="outline" size="sm" onClick={() => {
                                        setReactivating(selectedWithdrawn.map(asTarget))
                                        setIsReactivateOpen(true)
                                    }}>
                                    <UserCheck className="size-4" />
                                    Reincorporar{selectedWithdrawn.length > 1 ? ` (${selectedWithdrawn.length})` : ""}
                                </Button>
                            )}
                            {canRemoveSelected && (
                                <Button variant="destructive" size="icon-sm" aria-label="Eliminar" title="Eliminar" onClick={() => {
                                        setRemoving(selected.map(asTarget))
                                        setIsConfirmingBatchDelete(true)
                                    }}>
                                    <Trash2 className="size-4" />
                                </Button>
                            )}
                        </div>
                </div>
            )}

            <div className="@container overflow-hidden rounded-lg border border-border bg-card">
                {/* Una sola cabecera de columnas para toda la lista */}
                <div className="hidden items-center gap-5 border-b border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground @2xl:flex">
                    <span className="w-[4.75rem] shrink-0" />
                    <span className="min-w-0 flex-1">Estudiante</span>
                    {columns.email && <span className={cn("shrink-0", COL_EMAIL)}>Correo</span>}
                    {showCode && <span className={cn("shrink-0", COL_CODE)}>Código</span>}
                    {columns.grade && <span className={cn("shrink-0", COL_GRADE)}>Nota</span>}
                    {columns.performance && <span className={cn("shrink-0", COL_PERFORMANCE)}>Desempeño</span>}
                    {columns.attendance && <span className={cn("shrink-0", COL_ATTENDANCE)}>Asistencia</span>}
                    {columns.status && <span className={cn("shrink-0", COL_STATUS)}>Estado</span>}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="shrink-0 text-muted-foreground"
                                aria-label="Elegir columnas"
                                title="Elegir columnas"
                            >
                                <Settings2 className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Columnas</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {COLUMN_OPTIONS.filter((c) => isInstitutional || c.key !== "code").map((c) => (
                                <DropdownMenuCheckboxItem
                                    key={c.key}
                                    checked={columns[c.key]}
                                    onCheckedChange={(checked) => toggleColumn(c.key, checked === true)}
                                    onSelect={(e) => e.preventDefault()}
                                >
                                    {c.label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <ul className="divide-y divide-border">
                    {items.map((estudiante, idx) => {
                        const studentId = estudiante.id || estudiante.studentId || estudiante.nanoId || String(idx)
                        const isSelected = selectedIds.has(studentId)
                        const rawDesempeno = (estudiante.desempeno || "").toLowerCase()
                        const finalGrade = typeof estudiante.finalGrade === "number" ? estudiante.finalGrade : (typeof estudiante.promedio === "number" ? estudiante.promedio : 0)
                        // A quien ya no está no se le muestran notas ni riesgo: aquí ya no se le evalúa
                        const gone = hasLeft(estudiante)
                        const hasGrade = !gone && finalGrade > 0
                        const desempeno = !hasGrade ? sinNotasConfig : desempenoConfig[rawDesempeno as DesempenoAcademico] || (
                            estudiante.performanceLevel?.toLowerCase().includes("super") ? desempenoConfig.superior :
                            estudiante.performanceLevel?.toLowerCase().includes("alt") ? desempenoConfig.alto :
                            estudiante.performanceLevel?.toLowerCase().includes("basic") ? desempenoConfig.basico :
                            desempenoConfig.bajo
                        )
                        const performanceLabel = hasGrade ? (estudiante.performanceLevel || desempeno.label) : sinNotasConfig.label
                        const period = estudiante.leftAtUtc ? transferPeriodName(periods, estudiante.leftAtUtc) : undefined
                        const isReprobando = estudiante.isPassing === false && hasGrade
                        const isEnRiesgo = !gone && (isReprobando || estudiante.estado === "en-riesgo")
                        const statusLabel = getStudentStatusInfo(estudiante.status).label

                        const attendance = typeof estudiante.asistencia === "number" ? estudiante.asistencia : 0

                        const subtitle = [
                            // "Activo" es lo normal: bajo el nombre solo se avisa otro estado cuando su columna está oculta
                            gone ? [statusLabel, period].filter(Boolean).join(" en ") : null,
                            estudiante.isTransferredGrade && estudiante.transferredFromClassName
                                ? `Definitiva de ${estudiante.transferredFromClassName}`
                                : null,
                            isReprobando ? "Reprobando" : isEnRiesgo ? "En riesgo" : null,
                        ].filter(Boolean)

                        return (
                            <li
                                key={studentId}
                                onClick={() => {
                                    setSelectedStudentId(studentId)
                                    setFallbackStudent(estudiante)
                                }}
                                className={cn(
                                    "group/row flex cursor-pointer items-center gap-5 px-3 py-2 transition-colors hover:bg-muted/40",
                                    isSelected && "bg-muted/50"
                                )}
                            >
                                <div className="flex shrink-0 items-center gap-3">
                                {/* Número que se vuelve casilla al pasar el cursor */}
                                <div
                                    className="flex size-8 shrink-0 items-center justify-center"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {!isConsulting && <button
                                        type="button"
                                        onClick={() => toggleSelectStudent(studentId)}
                                        aria-label={isSelected ? "Deseleccionar" : "Seleccionar"}
                                        aria-pressed={isSelected}
                                        className={cn(
                                            "size-5 items-center justify-center rounded-md border transition-colors",
                                            isSelected
                                                ? "flex border-primary bg-primary text-primary-foreground"
                                                : "hidden border-border bg-background text-transparent hover:border-foreground group-hover/row:flex"
                                        )}
                                    >
                                        <Check className="size-3.5" />
                                    </button>}
                                    {!isSelected && (
                                        <span className={cn("select-none text-xs tabular-nums text-muted-foreground", !isConsulting && "group-hover/row:hidden")}>
                                            {idx + 1}
                                        </span>
                                    )}
                                </div>

                                <StudentAvatar
                                    src={getStudentPhotoSource(estudiante)}
                                    firstName={estudiante.nombre}
                                    lastName={estudiante.apellido}
                                    className="size-8 shrink-0"
                                />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm text-foreground">
                                        <span className="font-medium">{estudiante.apellido.toUpperCase()}</span>{" "}
                                        {estudiante.nombre.toUpperCase()}
                                    </p>
                                    {subtitle.length > 0 && (
                                        <p className={cn("truncate text-xs", isReprobando ? "text-destructive" : "text-muted-foreground")}>
                                            {subtitle.join(" · ")}
                                        </p>
                                    )}
                                </div>

                                {columns.email && (
                                    <span className={cn("hidden shrink-0 items-center gap-1 text-sm text-muted-foreground @2xl:flex", COL_EMAIL)} title={estudiante.email || "Sin correo"}>
                                        <span className="min-w-0 truncate">{estudiante.email || "—"}</span>
                                        {estudiante.email && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                className="shrink-0 text-muted-foreground"
                                                aria-label={`Copiar el correo de ${estudiante.nombre} ${estudiante.apellido}`}
                                                title="Copiar correo"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    void copyEmail(estudiante.email!)
                                                }}
                                            >
                                                <Copy className="size-3.5" />
                                            </Button>
                                        )}
                                    </span>
                                )}

                                {showCode && (
                                    <span className={cn("hidden shrink-0 truncate text-sm text-muted-foreground @2xl:inline", COL_CODE)} title="Código">
                                        {estudiante.codigo || "—"}
                                    </span>
                                )}

                                {columns.grade && (
                                <span
                                    className={cn(
                                        "hidden shrink-0 text-sm tabular-nums @2xl:inline",
                                        COL_GRADE,
                                        isReprobando ? "font-medium text-destructive" : "text-foreground"
                                    )}
                                    title="Nota"
                                >
                                    {hasGrade ? finalGrade.toFixed(1) : "—"}
                                </span>
                                )}

                                {columns.performance && (
                                    <span className={cn("hidden shrink-0 @2xl:block", COL_PERFORMANCE)}>
                                        {gone ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", desempeno.className)}>
                                                {performanceLabel}
                                            </span>
                                        )}
                                    </span>
                                )}

                                {columns.attendance && (
                                <span className={cn("hidden shrink-0 items-center gap-2 @2xl:flex", COL_ATTENDANCE)} title="Asistencia">
                                    {gone ? <span className="text-sm text-muted-foreground">—</span> : (<>
                                    <span className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
                                        <span
                                            className="block h-full rounded-full bg-primary"
                                            style={{ width: `${Math.min(100, Math.max(0, attendance))}%` }}
                                        />
                                    </span>
                                    <span className="text-sm tabular-nums text-foreground">{attendance}%</span>
                                    </>)}
                                </span>
                                )}

                                {columns.status && (
                                    <span className={cn("hidden shrink-0 @2xl:block", COL_STATUS)} title="Estado">
                                        <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", gone ? "bg-warning/15 text-foreground" : "bg-muted text-muted-foreground")}>
                                            {statusLabel}
                                        </span>
                                    </span>
                                )}

                                <div className="flex shrink-0 items-center" onClick={(e) => e.stopPropagation()}>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                className="text-muted-foreground"
                                                aria-label={`Opciones de ${estudiante.nombre} ${estudiante.apellido}`}
                                                title="Opciones del estudiante"
                                            >
                                                <EllipsisIcon className="size-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    setSelectedStudentId(studentId)
                                                    setFallbackStudent(estudiante)
                                                }}
                                            >
                                                <Eye className="size-4" />
                                                Ver detalles
                                            </DropdownMenuItem>
                                            {!isConsulting && <DropdownMenuItem onClick={() => setEditingStudent(estudiante)}>
                                                <Pencil className="size-4" />
                                                Editar datos
                                            </DropdownMenuItem>}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </div>

            <RemoveStudentsDialog
                open={isConfirmingBatchDelete}
                onOpenChange={setIsConfirmingBatchDelete}
                students={removing}
                isPending={bulkRemoveMutation.isPending}
                onConfirm={handleBulkRemove}
            />

            {/* Traslado de los estudiantes seleccionados (solo interfaz por ahora) */}
            <ReactivateStudentsDialog
                open={isReactivateOpen}
                onOpenChange={setIsReactivateOpen}
                claseId={claseId}
                students={reactivating}
                onReactivated={() => setSelectedIds(new Set())}
            />

            <WithdrawStudentsDialog
                open={isWithdrawOpen}
                onOpenChange={setIsWithdrawOpen}
                claseId={claseId}
                students={withdrawing}
                onWithdrawn={() => setSelectedIds(new Set())}
            />

            <TransferStudentsDialog
                open={isTransferOpen}
                onOpenChange={setIsTransferOpen}
                students={moving}
                onTransferred={() => setSelectedIds(new Set())}
                currentClaseId={claseId}
                currentClassName={className}
            />

            {/* Drawer de detalle del estudiante seleccionado */}
            <ClassStudentsDetailStudent
                estudiante={activeStudent}
                periodName={periodName}
                open={Boolean(activeStudent)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setSelectedStudentId(null)
                        setFallbackStudent(null)
                    }
                }}
            />

            {/* Modal de edición completa del estudiante */}
            <EditStudentModal
                estudiante={editingStudent}
                open={Boolean(editingStudent)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditingStudent(null)
                }}
                claseId={claseId}
            />
        </div>
    )
}
