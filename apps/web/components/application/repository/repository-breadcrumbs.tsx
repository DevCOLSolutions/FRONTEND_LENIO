"use client"

import { ChevronRight } from "lucide-react"

const sectionLabels: Record<string, string> = {
    mine: "Mi unidad",
    shared: "Compartidos conmigo",
    favorites: "Favoritos",
    recent: "Recientes",
    trash: "Papelera",
}

interface RepositoryBreadcrumbProps {
    section: string
    path: { id: string; name: string }[]
    onNavigate: (index: number) => void
}

export function RepositoryBreadcrumb({ section, path, onNavigate }: RepositoryBreadcrumbProps) {
    return (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <button
                onClick={() => onNavigate(-1)}
                className="hover:text-foreground transition-colors"
            >
                {sectionLabels[section] ?? section}
            </button>

            {path.map((folder, index) => (
                <span key={folder.id} className="flex items-center gap-1">
                    <ChevronRight className="size-3.5" />
                    <button
                        onClick={() => onNavigate(index)}
                        className="hover:text-foreground transition-colors"
                    >
                        {folder.name}
                    </button>
                </span>
            ))}
        </div>
    )
}