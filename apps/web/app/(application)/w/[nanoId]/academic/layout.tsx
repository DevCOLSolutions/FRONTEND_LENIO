import React from "react"
import { AcademicSidebar } from "@/components/application/academic/academic-sidebar"

export default function AcademicLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-1 min-h-0 overflow-hidden">
            <AcademicSidebar />
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                {children}
            </div>
        </div>
    )
}
