"use client"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { SearchIcon } from "lucide-react"

interface RepositoryHeaderProps {
    search: string
    onSearchChange: (value: string) => void
}

export function RepositoryHeader({ search, onSearchChange }: RepositoryHeaderProps) {
    return (
        <div className="flex items-center justify-between ">
            <div className="">
                <h2 className="text-xl font-medium">Repositorio</h2>
                <p className="text-sm text-muted-foreground">Administra y organiza todos los archivos de tu espacio de trabajo</p>
            </div>
            <div className="relative w-[400px]">
                <InputGroup>
                    <InputGroupInput
                        id="inline-start-input"
                        placeholder="Buscar en tu repositorio..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                    <InputGroupAddon align="inline-start">
                        <SearchIcon className="text-muted-foreground" />
                    </InputGroupAddon>
                </InputGroup>
            </div>
        </div>
    )
}