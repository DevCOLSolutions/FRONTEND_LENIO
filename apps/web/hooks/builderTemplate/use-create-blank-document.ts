"use client"

import { useParams, useRouter } from "next/navigation"
import { sileo } from "sileo"
import { useCreateTemplate } from "@/hooks/builderTemplate/use-create-template"
import { buildInitialDocument } from "@/lib/builderTemplate/initial-document"
import { CATEGORY_BY_KIND, templateKindOf } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"

/** Crea un documento en blanco de la clase indicada y abre el lienzo. Lo usan el sidebar y el botón "Nuevo" del repositorio. */
export function useCreateBlankDocument() {
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId: string }>()
    const createTemplate = useCreateTemplate()

    const create = async (kind: TemplateKind): Promise<void> => {
        const def = templateKindOf(kind)
        try {
            const { template } = await createTemplate.mutateAsync({
                nombre: `${def.feminine ? "Nueva" : "Nuevo"} ${def.label.toLowerCase()}`,
                descripcion: "",
                categoria: CATEGORY_BY_KIND[kind],
                tipo: kind,
                generationStrategy: "unico",
                ...buildInitialDocument(),
            })
            router.push(`/w/${nanoId}/forms/${template.nanoId}`)
        } catch {
            sileo.error({ title: "No se pudo crear el documento", description: "Intenta nuevamente." })
        }
    }

    return { create, isCreating: createTemplate.isPending }
}
