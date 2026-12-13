"use client"

import { useState } from "react"
import { Clase } from "@/types/classes"
import ClassDetailSidebar, { ClassSection } from "./class-detail-sidebar"
import ClassSectionContent from "./class-section-content"

interface ClassDetailContentProps {
    clase: Clase
}
export default function ClassDetailContent({ clase }: ClassDetailContentProps) {
    const [activeSection, setActiveSection] = useState<ClassSection>("tablero")

    const handleSectionChange = (section: ClassSection) => {
        setActiveSection(section)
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
