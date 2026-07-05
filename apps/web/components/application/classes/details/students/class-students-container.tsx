"use client"

import { Clase } from "@/types/classes"
import { Button } from "@workspace/ui/components/button"
import { FileDown, Plus, Search } from "lucide-react"
import { useState } from "react"
import { normalizeText } from "@/lib/normalizeText"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { ClassStudentsList } from "./class-students-list"
import ClassStudentsToolbar from "./class-students-toolbar"

interface ClassStudentsContainerProps {
    clase: Clase
}

export default function ClassStudentsContainer({ clase }: ClassStudentsContainerProps) {
    const { data, isLoading } = useEstudiantes(clase.id)
    const [search, setSearch] = useState("")

    const items = data?.items ?? []
    const enRiesgo = items.filter((e) => e.estado === "en-riesgo").length

    const filtered = search.trim()
        ? items.filter((e) =>
            normalizeText(`${e.nombre} ${e.apellido}`).includes(normalizeText(search))
        )
        : items



    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 shrink-0">
                <div className="flex items-center  justify-between">
                    <div className="">
                        <h2 className="text-2xl font-medium">Estudiantes de  {clase?.nombre}</h2>
                        <p className="text-sm text-muted-foreground">
                            {items.length} estudiantes
                            {enRiesgo > 0 && (
                                <span className="ml-2 text-destructive font-medium">
                                    · {enRiesgo} en riesgo
                                </span>
                            )}
                        </p>
                    </div>
                </div>

            </div>

            <ClassStudentsToolbar search={search} setSearch={setSearch} className={clase.nombre} />

            {/* Lista */}
            <div className="flex-1 overflow-y-auto px-3">
                <ClassStudentsList
                    items={filtered}
                    isLoading={isLoading}
                    className={clase.nombre}
                />
            </div>
        </div>
    )
}