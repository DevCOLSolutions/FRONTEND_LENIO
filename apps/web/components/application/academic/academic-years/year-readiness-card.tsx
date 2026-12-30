"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, ChevronRight, Circle, Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useAcademicYearActions } from "@/hooks/academic/use-academic-year-actions"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useYearReadiness } from "@/hooks/academic/use-year-readiness"
import { pendingText, readinessTasks, type ReadinessTask } from "@/lib/academic/year-readiness"
import { useAcademicYearStore } from "@/store/academic-year-store"

/** Lo que falta para iniciar un año y el botón para iniciarlo. Si se inició con pendientes, siguen aquí hasta completarlos. */
export function YearReadinessCard({ yearId, nanoId }: { yearId: string; nanoId: string }) {
    const router = useRouter()
    const { getYearById } = useAcademicYears()
    const year = getYearById(yearId)
    const { data, isError } = useYearReadiness(year)
    const { run, pendingAction } = useAcademicYearActions()
    const [isConfirming, setIsConfirming] = useState(false)

    if (!year || (year.status !== "planning" && year.status !== "active")) return null
    const isPlanning = year.status === "planning"
    if (isError) {
        return (
            <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                No pudimos revisar qué falta por organizar en el año. Actualiza la página e inténtalo de nuevo.
            </p>
        )
    }
    if (!data) return null

    const tasks = readinessTasks(data)
    const hasPending = tasks.some((t) => !t.isDone)
    if (!isPlanning && !hasPending) return null
    const isStarting = pendingAction === "activate"

    const open = (section: string) => {
        // Las demás pantallas trabajan con el año elegido.
        useAcademicYearStore.getState().setSelectedYearId(year.id)
        router.push(`/w/${nanoId}/academic/${section}`)
    }

    const start = async () => {
        await run("activate", year)
        setIsConfirming(false)
    }

    return (
        <section className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                    <h2 className="text-sm font-medium text-foreground">
                        {isPlanning ? `Para iniciar el año lectivo ${year.name}` : `Falta por organizar en ${year.name}`}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {isPlanning && data.otherActiveYear
                            ? `El año ${data.otherActiveYear} sigue activo. Ciérralo para poder iniciar este.`
                            : pendingText(tasks)}
                    </p>
                </div>
                {isPlanning && (
                    <Button
                        className="shrink-0"
                        variant={hasPending ? "outline" : "default"}
                        onClick={() => setIsConfirming(true)}
                        disabled={!data.canStart || isStarting}
                    >
                        {isStarting && <Loader2 className="size-4 animate-spin" />}
                        Iniciar año lectivo
                    </Button>
                )}
            </div>
            <ul className="divide-y divide-border">
                {(isPlanning ? tasks : tasks.filter((t) => !t.isDone)).map((t) => (
                    <TaskRow key={t.topic} task={t} onOpen={t.section ? () => open(t.section!) : undefined} />
                ))}
            </ul>
            <ConfirmDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                tag="Año lectivo"
                title={`¿Inicias el año lectivo ${year.name}?`}
                description={
                    hasPending
                        ? "Todavía hay cosas por completar. Puedes iniciarlo así y terminarlas después."
                        : "Será el año activo del colegio: las clases, las matrículas y las notas nuevas quedan en él."
                }
                confirmLabel="Iniciar año"
                isPending={isStarting}
                onConfirm={start}
            />
        </section>
    )
}

function TaskRow({ task, onOpen }: { task: ReadinessTask; onOpen?: () => void }) {
    const content = (
        <>
            {task.isDone ? (
                <Check className="size-4 shrink-0 text-success" aria-hidden />
            ) : (
                <Circle className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <span className={task.isDone ? "text-muted-foreground" : "text-foreground"}>
                <span className="sr-only">{task.isDone ? "Listo: " : "Pendiente: "}</span>
                {task.title}
            </span>
            {!task.isDone && task.isRequired && <span className="text-xs text-muted-foreground">Necesario para iniciar</span>}
        </>
    )
    if (!onOpen) return <li className="flex items-center gap-3 px-4 py-2.5 text-sm">{content}</li>
    return (
        <li>
            <button
                type="button"
                onClick={onOpen}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
                {content}
                <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
            </button>
        </li>
    )
}
