import { useState } from "react"
import {
    EllipsisIcon,
    UserIcon,
    CalendarIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"

import { useRepositorio } from "@/hooks/repository/use-repository"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatDate } from "@/lib/dateFormat"
import { RepoNode } from "@/types/RepoNode"
import { cn } from "@workspace/ui/lib/utils"

type RepositoryGridProps = {
    items: RepoNode[]
    isLoading: boolean
    onOpenFolder: (folder: RepoNode) => void
}

export const RepositoryGrid = ({ items, isLoading, onOpenFolder }: RepositoryGridProps) => {


    return (
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {items.map((item) => (
                <div
                    key={item.id}
                    onDoubleClick={() => {
                        if (item.type === "folder") {
                            onOpenFolder(item)
                        }
                    }}
                    className={cn(
                        "group rounded-2xl border bg-background p-3 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
                        item.type === "folder" && "cursor-pointer"
                    )}
                >
                    <div className=" flex items-center justify-between">
                        <div className="flex gap-3 items-center justify-center">
                            <RepoIcon
                                type={item.type}
                                paletteId={item.paletteId}
                                size={29}
                            />
                            <h3 className="line-clamp-2 text-sm font-base leading-6 truncate">
                                {item.name}
                            </h3>

                        </div>

                        <Button
                            size="icon"
                            variant="ghost"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                        >
                            <EllipsisIcon className="size-4" />
                        </Button>
                    </div>




                </div>
            ))}
        </div>
    )
}

