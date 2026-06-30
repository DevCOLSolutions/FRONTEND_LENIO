"use client"

import { ChevronDown, ChevronRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import RepositoryCreate from "./repository-create"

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

export function RepositoryBreadcrumb({
    section,
    path,
    onNavigate,
}: RepositoryBreadcrumbProps) {
    const hasPath = path.length > 0

    return (
        <div className="flex items-center gap-1 text-md text-foreground  pb-3">
            {hasPath ? (
                <Button className="text-md font-medium " variant="ghost" onClick={() => onNavigate(-1)}>
                    {sectionLabels[section] ?? section}
                </Button>
            ) : (
                <RepositoryCreate
                    trigger={
                        <Button
                            className="text-md font-medium bg-accent"
                            variant="ghost" onClick={() => onNavigate(-1)}>
                            {sectionLabels[section] ?? section}
                            <ChevronDown className="size-4" />
                        </Button>
                    }
                />
            )}

            {path.map((folder, index) => {
                const isLast = index === path.length - 1

                return (
                    <span key={folder.id} className="flex items-center gap-1 ">
                        <ChevronRight className="size-3.5" />

                        {isLast ? (
                            <RepositoryCreate
                                trigger={
                                    <Button
                                        className="text-md font-medium bg-accent"
                                        variant="ghost"
                                        onClick={() => onNavigate(index)}
                                    >
                                        {folder.name}
                                        <ChevronDown className="size-4" />
                                    </Button>
                                }
                            />
                        ) : (
                            <Button
                                variant="ghost"
                                className="bg-accent"
                                onClick={() => onNavigate(index)}
                            >
                                {folder.name}
                            </Button>
                        )}
                    </span>
                )
            })}
        </div>
    )
}