"use client"

import { Clase } from "@/types/classes"
import { useState, useMemo, useEffect } from "react"
import { normalizeText } from "@/lib/normalizeText"
import { isStudentActive, isTransferred } from "@/lib/student-active"
import { useTransferPeriods } from "@/hooks/classes/use-transfer-periods"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { ClassStudentsList } from "./class-students-list"
import { ClassStudentsSkeleton } from "./class-students-skeleton"
import ClassStudentsToolbar from "./class-students-toolbar"
import { ClassStudentsEmptyState } from "./class-students-empty-state"
import {
    AcademicPeriodOption,
    SortOption,
    StatusFilter,
    findCurrentAcademicPeriod,
} from "./class-students-filters"

interface ClassStudentsContainerProps {
    clase: Clase
}

export default function ClassStudentsContainer({ clase }: ClassStudentsContainerProps) {
    const classId = clase.id || clase.nanoId
    const { data: gradingSetup } = useClassGradingSetup(classId)

    // Estados de filtros
    const [search, setSearch] = useState("")
    const [desempeno, setDesempeno] = useState("todos")
    const [sortBy, setSortBy] = useState<SortOption>("apellido-asc")
    const [estado, setEstado] = useState<StatusFilter>("todos")
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")

    const { data, isLoading, isFetching } = useEstudiantes(classId, selectedPeriodId, { includeTransferred: true })
    // Recién registrados: mientras llega la lista se muestra la tabla cargando en vez de saltar.
    const [isArriving, setIsArriving] = useState(false)

    const items = data?.items ?? []
    // Quien se trasladó solo aparece cuando se pide con el filtro
    const enrolled = items.filter((s) => !isTransferred(s))

    // Obtener periodos reales de la clase desde el backend mediante TanStack Query
    const periods: AcademicPeriodOption[] = useMemo(() => {
        const raw = gradingSetup?.academicPeriods || (clase as any)?.academicPeriods
        if (!raw || !Array.isArray(raw)) return []

        return raw.map((p, idx) => ({
            id: p.id || `p_${idx}`,
            name: p.name,
            weightPercentage: p.weightPercentage,
            isClosed: p.isClosed,
            startDate: p.startDate,
            endDate: p.endDate,
        }))
    }, [gradingSetup?.academicPeriods, (clase as any)?.academicPeriods])

    // Seleccionar por defecto el periodo correspondiente a la fecha actual según los datos del backend
    useEffect(() => {
        if (periods.length > 0) {
            const isValidCurrent = selectedPeriodId === "all" || periods.some((p) => p.id === selectedPeriodId)
            if (!isValidCurrent) {
                const currentPeriod = findCurrentAcademicPeriod(periods)
                if (currentPeriod?.id) {
                    setSelectedPeriodId(currentPeriod.id)
                }
            }
        }
    }, [periods, selectedPeriodId])

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- ya llegaron, o el servidor no trajo nada
        if (isArriving && !isFetching) setIsArriving(false)
    }, [isArriving, isFetching])

    const showSkeleton = isLoading || (isArriving && items.length === 0)

    const transferPeriods = useTransferPeriods(
        classId,
        items.filter(isTransferred).map((s) => s.id),
        periods
    )

    const activePeriod = periods.find((p) => p.id === selectedPeriodId)
    const activePeriodName = selectedPeriodId === "all"
        ? "Todos los periodos (Anual)"
        : (activePeriod?.name || "")

    const hasActiveFilters = Boolean(
        search.trim() ||
        (desempeno && desempeno.toLowerCase() !== "todos") ||
        estado !== "todos" ||
        sortBy !== "apellido-asc"
    )

    const handleResetFilters = () => {
        setSearch("")
        setDesempeno("todos")
        setSortBy("apellido-asc")
        setEstado("todos")
    }

    // Filtrar y ordenar la lista de estudiantes
    const filtered = useMemo(() => {
        let result = items.filter((s) => isTransferred(s) === (estado === "trasladados"))

        // 1. Filtro por búsqueda (nombre, apellido, código, email)
        if (search.trim()) {
            const term = normalizeText(search).toLowerCase()
            result = result.filter((e) => {
                const fullName = normalizeText(`${e.nombre} ${e.apellido}`).toLowerCase()
                const reverseFullName = normalizeText(`${e.apellido} ${e.nombre}`).toLowerCase()
                const codigo = normalizeText(e.codigo || "").toLowerCase()
                const email = normalizeText(e.email || "").toLowerCase()
                return (
                    fullName.includes(term) ||
                    reverseFullName.includes(term) ||
                    codigo.includes(term) ||
                    email.includes(term)
                )
            })
        }

        // 2. Filtro por desempeño
        if (desempeno && desempeno.toLowerCase() !== "todos") {
            const target = normalizeText(desempeno).toLowerCase()
            result = result.filter((e) => {
                // Sin notas no hay desempeño: no entra en ningún nivel
                const grade = typeof e.finalGrade === "number" ? e.finalGrade : (typeof e.promedio === "number" ? e.promedio : 0)
                if (grade <= 0) return false
                const studentDesempeno = normalizeText(e.desempeno || "").toLowerCase()
                const studentPerfLevel = normalizeText(e.performanceLevel || "").toLowerCase()
                return studentDesempeno === target || studentPerfLevel === target
            })
        }

        if (estado === "activos" || estado === "inactivos") {
            result = result.filter((e) => isStudentActive(e) === (estado === "activos"))
        }

        // 3. Ordenamiento
        result.sort((a, b) => {
            switch (sortBy) {
                case "name-asc":
                    return (a.nombre || "").localeCompare(b.nombre || "", "es", { sensitivity: "base" })
                case "name-desc":
                    return (b.nombre || "").localeCompare(a.nombre || "", "es", { sensitivity: "base" })
                case "apellido-asc":
                    return (a.apellido || "").localeCompare(b.apellido || "", "es", { sensitivity: "base" })
                case "promedio": {
                    const gradeA = a.finalGrade ?? a.promedio ?? 0
                    const gradeB = b.finalGrade ?? b.promedio ?? 0
                    return gradeB - gradeA
                }
                case "asistencia":
                    return (b.asistencia ?? 0) - (a.asistencia ?? 0)
                default:
                    return 0
            }
        })

        return result
    }, [items, search, desempeno, estado, sortBy])

    return (
        <div className="@container flex h-full flex-col overflow-hidden">
            {items.length > 0 && (
                <ClassStudentsToolbar
                    search={search}
                    setSearch={setSearch}
                    className={clase.nombre}
                    claseId={classId}
                    students={enrolled}
                    filteredStudents={filtered}
                    desempeno={desempeno}
                    setDesempeno={setDesempeno}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    estado={estado}
                    setEstado={setEstado}
                    selectedPeriodId={selectedPeriodId}
                    setSelectedPeriodId={setSelectedPeriodId}
                    periods={periods}
                    hasActiveFilters={hasActiveFilters}
                    onResetFilters={handleResetFilters}
                />
            )}

            {/* Lista, tabla cargando o pantalla para pegar la lista */}
            <div className="min-h-0 flex-1 overflow-y-auto">
                {showSkeleton ? (
                    <ClassStudentsSkeleton withToolbar={items.length === 0} />
                ) : items.length === 0 ? (
                    <ClassStudentsEmptyState claseId={classId} className={clase.nombre} onRegistered={() => setIsArriving(true)} />
                ) : (
                    <ClassStudentsList
                        items={filtered}
                        transferPeriods={transferPeriods}
                        className={clase.nombre}
                        claseId={classId}
                        periodName={activePeriodName}
                        hasActiveFilters={hasActiveFilters}
                        onResetFilters={handleResetFilters}
                    />
                )}
            </div>
        </div>
    )
}
