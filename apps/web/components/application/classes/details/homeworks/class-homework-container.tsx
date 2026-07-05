"use client"

import { Clase } from "@/types/classes"
import { EstadoTarea } from "@/types/homeworks"
import { Button } from "@workspace/ui/components/button"
import { Plus } from "lucide-react"
import TareasSection from "./class-homework-section"

const SECCIONES: { estado: EstadoTarea; label: string; defaultOpen: boolean }[] = [
    { estado: "draft", label: "Borradores", defaultOpen: false },
    { estado: "scheduled", label: "Programadas", defaultOpen: false },
    { estado: "published", label: "Publicadas", defaultOpen: true },
    { estado: "closed", label: "Cerradas", defaultOpen: false },
    { estado: "archived", label: "Archivadas", defaultOpen: false },
]

export default function ClassHomeworksContainer({ clase }: { clase: Clase }) {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
                <div>
                    <h2 className="text-xl font-medium">Tareas</h2>
                    <p className="text-sm text-muted-foreground">
                        Gestiona las tareas y actividades de la clase
                    </p>
                </div>
                <Button size="sm">
                    <Plus className="size-4" />
                    Nueva tarea
                </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-2">
                {SECCIONES.map((seccion) => (
                    <TareasSection
                        key={seccion.estado}
                        claseId={clase.id}
                        estado={seccion.estado}
                        label={seccion.label}
                        defaultOpen={seccion.defaultOpen}
                    />
                ))}
            </div>
        </div>
    )
}