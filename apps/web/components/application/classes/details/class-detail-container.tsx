"use client"

import { useClase } from "@/hooks/classes/use-claseDetails"
import ClassDetailContent from "./class-detail-content"
import { useClaseStore } from "@/store/class-store"
import { useEffect } from "react"

interface ClassDetailContainerProps {
    nanoId: string
}

export default function ClassDetailContainer({ nanoId }: ClassDetailContainerProps) {
    const { data: clase, isLoading, isError, error } = useClase(nanoId)
    const setActive = useClaseStore((s) => s.setActive)

    useEffect(() => {
        if (clase) setActive(clase)
        return () => setActive(null) // limpia al salir
    }, [clase, setActive])

    if (isLoading) return <div className="p-6">Cargando...</div>
    if (isError) return <div className="p-6 text-red-500">Error: {error?.message}</div>





    return (
        <div className="flex flex-col h-full ">
            <ClassDetailContent clase={clase!} />
        </div>
    )
}