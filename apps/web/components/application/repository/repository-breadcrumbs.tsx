"use client"
import { ChevronDown, ChevronRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import RepositoryCreate from "./repository-create"
import { useRepository } from "@/context/context-repository"

const sectionLabels: Record<string, string> = {
    mine: "Mi unidad",
    shared: "Compartidos conmigo",
    favorites: "Favoritos",
    recent: "Recientes",
    trash: "Papelera",
}

export function RepositoryBreadcrumb() {
    const { section, folderPath, handleBreadcrumbNavigate } = useRepository()

    const hasPath = folderPath.length > 0

    return (
        <div className="flex items-center gap-1 text-md text-foreground  pb-3">
            {hasPath ? (
                <Button className="text-sm font-medium " variant="ghost" onClick={() => handleBreadcrumbNavigate(-1)}>
                    {sectionLabels[section] ?? section}
                </Button>
            ) : (
                <RepositoryCreate
                    trigger={
                        <Button
                            className="text-sm font-medium bg-accent"
                            variant="ghost" onClick={() => handleBreadcrumbNavigate(-1)}>
                            {sectionLabels[section] ?? section}
                            <ChevronDown className="size-4" />
                        </Button>
                    }
                />
            )}

            {folderPath.map((folder, index) => {
                const isLast = index === folderPath.length - 1

                return (
                    <span key={folder.id} className="flex items-center gap-1 ">
                        <ChevronRight className="size-3.5" />

                        {isLast ? (
                            <RepositoryCreate
                                trigger={
                                    <Button
                                        className="text-sm font-medium bg-accent"
                                        variant="ghost"
                                        onClick={() => handleBreadcrumbNavigate(index)}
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
                                onClick={() => handleBreadcrumbNavigate(index)}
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