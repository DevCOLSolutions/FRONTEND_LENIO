"use client"

import ClassStudentsContainer from "@/components/application/classes/details/students/class-students-container"
import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useClase } from "@/hooks/classes/use-claseDetails"

export default function ClassStudentsPage() {
    const { claseId } = useParams<{ nanoId: string; claseId: string }>()
    const storeClase = useClaseStore((s) => s.active)
    const { data: queryClase } = useClase(claseId)

    const clase = storeClase || queryClase
    if (!clase) return null

    return <ClassStudentsContainer clase={clase} />
}
