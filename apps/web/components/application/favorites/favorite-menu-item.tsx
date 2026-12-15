"use client"

import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { useFavorite } from "@/hooks/favorites/use-favorites"
import type { FavoriteType } from "@/lib/favorites/favorites-api"

interface FavoriteMenuItemProps {
    type: FavoriteType
    targetPublicId: string
    name: string
}

/** Opción de menú para marcar o quitar un favorito, con la estrella como emoji. */
export function FavoriteMenuItem({ type, targetPublicId, name }: FavoriteMenuItemProps) {
    const { isFavorite, toggle } = useFavorite(type, targetPublicId, name)
    return (
        <DropdownMenuItem onSelect={toggle}>
            <span aria-hidden="true" className="flex size-4 items-center justify-center text-sm leading-none">⭐</span>
            {isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        </DropdownMenuItem>
    )
}
