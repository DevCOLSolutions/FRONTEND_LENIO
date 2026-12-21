"use client"

import { useParams, useRouter } from "next/navigation"
import { errorText, fileNotices } from "@/lib/repository-notices"
import { useCreateTemplate } from "@/hooks/builderTemplate/use-create-template"
import { buildInitialDocument } from "@/lib/builderTemplate/initial-document"
import { CATEGORY_BY_KIND, templateKindOf } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"

/** Crea un documento en blanco de la clase indicada y abre el lienzo. Lo usan el sidebar y el botón "Nuevo" del repositorio. */
export function useCreateBlankDocument() {
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId: string }>()
    const createTemplate = useCreateTemplate()

    const create = async (kind: TemplateKind, parentNodeId?: string | null): Promise<void> => {
        const def = templateKindOf(kind)
        try {
            const { template } = await createTemplate.mutateAsync({
                nombre: `${def.feminine ? "Nueva" : "Nuevo"} ${def.label.toLowerCase()}`,
                descripcion: "",
                categoria: CATEGORY_BY_KIND[kind],
                tipo: kind,
                generationStrategy: "unico",
                ...buildInitialDocument(),
                parentNodeId,
            })
            // Primero se ve que ya existe y el aviso explica a dónde vamos; un momento después se abre el lienzo.
            fileNotices.documentCreated(template.nombre, def.label)
            await new Promise((resolve) => setTimeout(resolve, 1400))
            router.push(`/w/${nanoId}/lab/${template.nanoId}`)
        } catch (err) {
            fileNotices.documentCreateFailed(errorText(err))
        }
    }

    return { create, isCreating: createTemplate.isPending }
}
