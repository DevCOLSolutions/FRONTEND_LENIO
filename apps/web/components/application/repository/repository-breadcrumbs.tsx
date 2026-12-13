"use client"
import { ChevronDown, ChevronRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import RepositoryCreate from "./repository-create"
import { FolderPath } from "@/context/context-repository"


const sectionLabels: Record<string, string> = {
    mine: "Mi unidad",
    shared: "Compartidos conmigo",
    favorites: "Favoritos",
    recent: "Recientes",
    trash: "Papelera",
    files: "Archivos"
}

type RepositoryBreadcrumbProps = {
    section: string
    folderPath: FolderPath[]
    handleBreadcrumbNavigate: (index: number) => void
    currentFolderId: string | null
}

export function RepositoryBreadcrumb({ section, folderPath, handleBreadcrumbNavigate, currentFolderId }: RepositoryBreadcrumbProps) {

    const hasPath = folderPath.length > 0

    return (
        <div className="flex items-center gap-1 text-md text-foreground  pb-3">
            {hasPath ? (
                <Button className="text-sm font-medium " variant="ghost" onClick={() => handleBreadcrumbNavigate(-1)}>
                    {sectionLabels[section] ?? section}
                </Button>
            ) : section === "trash" ? (
                <span className="text-sm font-semibold px-2 py-1 flex items-center gap-2 text-foreground">
                    Papelera de reciclaje
                </span>
            ) : (
                <RepositoryCreate
                    currentFolderId={currentFolderId}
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
                                currentFolderId={currentFolderId}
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