"use client"

import React from "react"
import { useSelectedLayoutSegment } from "next/navigation"
import { AcademicSidebar } from "@/components/application/academic/academic-sidebar"

export default function AcademicLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // El asistente ocupa toda la pantalla: el menú de Académico distrae y en el celular no deja leer.
    const isSetup = useSelectedLayoutSegment() === "structure"

    return (
        <div className="flex flex-1 min-h-0 overflow-hidden">
            {!isSetup && <AcademicSidebar />}
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                {children}
            </div>
        </div>
    )
}
