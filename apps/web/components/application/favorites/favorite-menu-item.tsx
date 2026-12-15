"use client"

import { Star } from "lucide-react"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { useFavorite } from "@/hooks/favorites/use-favorites"
import type { FavoriteType } from "@/lib/favorites/favorites-api"

interface FavoriteMenuItemProps {
    type: FavoriteType
    targetPublicId: string
    name: string
}

/** Opción de menú para marcar o quitar un favorito, con la estrella. */
export function FavoriteMenuItem({ type, targetPublicId, name }: FavoriteMenuItemProps) {
    const { isFavorite, toggle } = useFavorite(type, targetPublicId, name)
    return (
        <DropdownMenuItem onSelect={toggle}>
            <Star />
            {isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        </DropdownMenuItem>
    )
}
