// lib/component-library-rules.ts
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"

export function filtrarBibliotecaVisible(
    items: ComponentLibraryItem[],
    organizationId: string,
    userId: string
): ComponentLibraryItem[] {
    return items.filter((item) => {
        if (item.scope === "system") return true
        if (item.scope === "organization") return item.organizationId === organizationId
        if (item.scope === "personal") return item.organizationId === organizationId && item.creadoPor === userId
        return false
    })
}