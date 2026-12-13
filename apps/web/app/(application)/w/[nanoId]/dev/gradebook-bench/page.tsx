"use client"

/**
 * Solo desarrollo: planilla de calificaciones con datos sintéticos para medir rendimiento.
 * No usa API ni escribe en la base de datos.
 * Parámetros: ?students=40&axes=4&instruments=3&activities=4
 */
import { Profiler, useMemo, type ProfilerOnRenderCallback } from "react"
import { notFound, useSearchParams } from "next/navigation"
import { GradebookSpreadsheet } from "@/components/application/classes/details/evaluations/gradebook-spreadsheet"
import type { ClassGradebookGridResponse, GradebookCellEntry, GradebookColumn, GradebookStudent } from "@/types/gradebook"

interface BenchStats {
    commits: { phase: string; actualDuration: number }[]
}

declare global {
    interface Window {
        __bench?: BenchStats
    }
}

function num(value: string | null, fallback: number) {
    const n = Number(value)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

function buildGrid(students: number, axes: number, instruments: number, activities: number): ClassGradebookGridResponse {
    const periodId = "bench-period"
    const columns: GradebookColumn[] = []
    const grades: GradebookCellEntry[] = []
    const studentList: GradebookStudent[] = Array.from({ length: students }, (_, i) => ({
        id: `st-${i}`,
        studentCode: String(1000 + i),
        firstName: `Nombre${i}`,
        lastName: `Apellido${i}`,
        fullName: `APELLIDO${i} NOMBRE${i}`,
    }))

    const axisWeight = 100 / axes
    const instrumentWeight = 100 / instruments
    const leafLocal = 100 / activities
    let order = 0
    for (let a = 0; a < axes; a++) {
        const axisId = `axis-${a}`
        columns.push({
            id: axisId, name: `Eje ${a + 1}`, type: "Group", parentId: null, periodId,
            localWeightPercentage: axisWeight, globalWeightPercentage: axisWeight, orderIndex: order++,
        })
        for (let g = 0; g < instruments; g++) {
            const instId = `inst-${a}-${g}`
            columns.push({
                id: instId, name: `Instrumento ${a + 1}.${g + 1}`, type: "Group", parentId: axisId, periodId,
                localWeightPercentage: instrumentWeight, globalWeightPercentage: (axisWeight * instrumentWeight) / 100, orderIndex: order++,
            })
            for (let l = 0; l < activities; l++) {
                const leafId = `leaf-${a}-${g}-${l}`
                columns.push({
                    id: leafId, name: `Actividad ${l + 1}`, type: "Leaf", parentId: instId, periodId,
                    localWeightPercentage: leafLocal, globalWeightPercentage: (axisWeight * instrumentWeight * leafLocal) / 10000, orderIndex: order++,
                })
                for (let s = 0; s < students; s++) {
                    // Determinista: ~85 % de celdas con nota entre 1.0 y 5.0
                    const seed = (a * 7 + g * 13 + l * 17 + s * 31) % 20
                    if (seed < 17) grades.push({ nodeId: leafId, studentId: `st-${s}`, score: Number((1 + ((seed * 7 + s) % 41) / 10).toFixed(1)), isExcused: false })
                }
            }
        }
    }

    return {
        classId: "bench",
        schemeId: "bench-scheme",
        hasScheme: true,
        scaleMin: 1,
        scaleMax: 5,
        passingScore: 3,
        decimalPlaces: 1,
        columns,
        students: studentList,
        grades,
        academicPeriods: [{ id: periodId, name: "Periodo de prueba", weightPercentage: 100, isClosed: false }],
        performanceLevels: [],
    }
}

export default function GradebookBenchPage() {
    const params = useSearchParams()
    if (process.env.NODE_ENV === "production") notFound()

    const students = num(params.get("students"), 40)
    const axes = num(params.get("axes"), 4)
    const instruments = num(params.get("instruments"), 3)
    const activities = num(params.get("activities"), 4)
    const gridData = useMemo(() => buildGrid(students, axes, instruments, activities), [students, axes, instruments, activities])

    const onRender: ProfilerOnRenderCallback = (_id, phase, actualDuration) => {
        if (typeof window === "undefined") return
        window.__bench ??= { commits: [] }
        window.__bench.commits.push({ phase, actualDuration })
    }

    return (
        <div className="space-y-2 p-4">
            <p className="text-xs text-muted-foreground">
                Datos sintéticos: {students} estudiantes × {axes * instruments * activities} actividades ({gridData.grades.length} notas). No se guarda nada.
            </p>
            <Profiler id="gradebook" onRender={onRender}>
                <GradebookSpreadsheet
                    gridData={gridData}
                    selectedPeriodId="bench-period"
                    searchTerm=""
                    isEditMode
                    onRecordGrade={async () => undefined}
                />
            </Profiler>
        </div>
    )
}
