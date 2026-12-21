"use client"

import type React from "react"
import { ChevronRight, FolderTree } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export interface RepositoryCrumb {
    id: string
    name: string
}

interface RepositoryBreadcrumbsProps {
    crumbs: RepositoryCrumb[]
    onNavigate: (id: string) => void
    /** Opciones rápidas de la carpeta en la que estás (por ejemplo, el menú de crear y subir): salen tras la última migaja, con una flecha. */
    currentActions?: React.ReactNode
}

/** Ruta de carpetas: la primera migaja es el inicio de la vista y la última, donde estás. */
export function RepositoryBreadcrumbs({ crumbs, onNavigate, currentActions }: RepositoryBreadcrumbsProps) {
    if (crumbs.length === 0) return null
    return (
        <nav aria-label="Ruta de carpetas" className="flex shrink-0 items-center gap-1 overflow-x-auto text-sm">
            {crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1
                return (
                    <div key={crumb.id || idx} className="flex shrink-0 items-center gap-1">
                        {idx > 0 && <ChevronRight className="size-4 text-muted-foreground/60" />}
                        <Button
                            variant="ghost"
                            className={cn(
                                "h-8 gap-1.5 px-2 text-sm",
                                isLast ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}
                            onClick={() => onNavigate(crumb.id)}
                            aria-current={isLast ? "page" : undefined}
                        >
                            {idx === 0 && <FolderTree className="size-4" />}
                            {crumb.name}
                        </Button>
                        {isLast && currentActions}
                    </div>
                )
            })}
        </nav>
    )
}
