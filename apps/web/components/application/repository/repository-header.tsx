"use client"

import { useRepository } from "@/context/context-repository"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { SearchIcon, HardDrive, RefreshCw } from "lucide-react"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export function RepositoryHeader() {
    const { search, setSearch, refetch, isLoading } = useRepository()
    const { data: storageData } = useRepositoryStorage()

    return (
        <div className="flex items-center justify-between gap-4">
            <div>
                <h2 className="text-xl font-bold tracking-tight">Repositorio</h2>
                <p className="text-xs text-muted-foreground">
                    Administra y organiza todos los archivos y carpetas de tu espacio de trabajo
                </p>
            </div>

            <div className="flex items-center gap-3">
                {storageData && (
                    <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 border rounded-xl bg-muted/20 text-xs text-muted-foreground">
                        <HardDrive className="size-3.5 text-primary" />
                        <span>
                            <strong className="font-semibold text-foreground">{formatBytes(storageData.usedBytes)}</strong> / {formatBytes(storageData.maxBytes)}
                        </span>
                        <span className="text-[10px] bg-primary/10 text-primary font-medium px-1.5 py-0.5 rounded">
                            {storageData.usedPercentage}%
                        </span>
                        {storageData.planTier && (
                            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase">
                                {storageData.planTier}
                            </span>
                        )}
                    </div>
                )}

                <div className="relative w-[320px]">
                    <InputGroup>
                        <InputGroupInput
                            id="inline-start-input"
                            placeholder="Buscar en el repositorio..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <InputGroupAddon align="inline-start">
                            <SearchIcon className="text-muted-foreground size-4" />
                        </InputGroupAddon>
                    </InputGroup>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    className="size-9"
                    onClick={() => refetch()}
                    title="Actualizar repositorio"
                >
                    <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
                </Button>
            </div>
        </div>
    )
}