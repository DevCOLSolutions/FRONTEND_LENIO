"use client"

import { useState } from "react"
import { Clase } from "@/types/classes"
import ClassDetailSidebar, { ClassSection } from "./class-detail-sidebar"
import ClassSectionContent from "./class-section-content"

interface ClassDetailContentProps {
    clase: Clase
}

export default function ClassDetailContent({ clase }: ClassDetailContentProps) {
    const [activeSection, setActiveSection] = useState<ClassSection>(() => {
        if (typeof window === "undefined") return "anuncios"
        return (sessionStorage.getItem(`clase-section-${clase.nanoId}`) as ClassSection) ?? "anuncios"
    })

    const handleSectionChange = (section: ClassSection) => {
        setActiveSection(section)
        sessionStorage.setItem(`clase-section-${clase.nanoId}`, section)
    }

    return (
        <div className="flex h-full overflow-hidden">
            <ClassDetailSidebar
                clase={clase}
                activeSection={activeSection}
                onSectionChange={handleSectionChange}
            />
            <main className="flex-1 min-w-0 overflow-y-auto p-3">
                <ClassSectionContent clase={clase} section={activeSection} />
            </main>
        </div>
    )
}
