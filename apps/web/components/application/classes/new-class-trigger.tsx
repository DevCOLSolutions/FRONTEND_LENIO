"use client"

import React from "react"
import { CreateAcademicYearPopover } from "@/components/application/academic/create-academic-year-popover"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { useModalStore } from "@/store/modal-store"

interface NewClassTriggerProps {
    /** Un único elemento (botón) que dispara la creación de la clase. */
    children: React.ReactElement<{ onClick?: React.MouseEventHandler }>
}

/**
 * Convierte un botón en "crear clase". Si el espacio aún no tiene año escolar, en lugar del
 * asistente despliega el formulario del año escolar y, al crearlo, abre el asistente.
 */
export function NewClassTrigger({ children }: NewClassTriggerProps) {
    const openModal = useModalStore((s) => s.open)
    const { hasAcademicYears, isLoading } = useActiveAcademicYear()

    if (!isLoading && !hasAcademicYears) {
        return (
            <CreateAcademicYearPopover onCreated={() => openModal("new-class")}>
                {children}
            </CreateAcademicYearPopover>
        )
    }

    return React.cloneElement(children, { onClick: () => openModal("new-class") })
}
