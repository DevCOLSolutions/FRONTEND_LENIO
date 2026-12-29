"use client"

import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { useCreateMissingClasses, useMissingClasses } from "@/hooks/academic/use-school-classes"
import { getApiErrorMessage } from "@/lib/api/translator"

/** Ofrece crear las clases que faltan según los cursos y el plan de estudios. Si no falta ninguna, no aparece. */
export function MissingClassesNotice({ yearId }: { yearId: string | undefined }) {
    const { data } = useMissingClasses(yearId)
    const create = useCreateMissingClasses()
    if (!yearId || !data?.count) return null
    const isOne = data.count === 1

    const handleCreate = async () => {
        try {
            const { created } = await create.mutateAsync(yearId)
            sileo.success({ title: "Clases creadas", description: created === 1 ? "Creamos 1 clase, sin docente." : `Creamos ${created} clases, sin docente.` })
        } catch (err) {
            sileo.error({ title: "No pudimos crear las clases", description: getApiErrorMessage(err) })
        }
    }

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
                <h2 className="text-sm font-medium text-foreground">{isOne ? "Falta 1 clase por crear" : `Faltan ${data.count} clases por crear`}</h2>
                <p className="text-sm text-muted-foreground">Una por cada asignatura de cada curso, con los periodos y la escala del colegio. Quedan sin docente.</p>
            </div>
            <Button className="shrink-0" onClick={handleCreate} disabled={create.isPending}>
                {create.isPending && <Loader2 className="size-4 animate-spin" />}
                {isOne ? "Crear la clase" : "Crear las clases"}
            </Button>
        </section>
    )
}
