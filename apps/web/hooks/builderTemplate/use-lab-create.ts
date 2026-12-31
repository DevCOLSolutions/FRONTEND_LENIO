import { useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { sileo } from "sileo"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useCreateTemplate } from "@/hooks/builderTemplate/use-create-template"
import { buildInitialDocument } from "@/lib/builderTemplate/initial-document"
import { CATEGORY_BY_KIND, DEFAULT_TEMPLATE_KIND } from "@/lib/builderTemplate/template-kind"
import { LabConversationStorageService } from "@/lib/builderTemplate/lab-conversation-storage-service"
import type { TemplateKind } from "@/types/builderTemplate/template"
import type { ComposerSubmit } from "@/components/application/assistant/assistant-composer"
import type { PageSetupConfig } from "@/components/application/forms/create-format-modal"
import { useWorkspaceGuideStore } from "@/store/workspace-guide-store"

/** Crear documentos de Lenio Lab (desde el asistente o con la configuración de página) y abrirlos en el lienzo. */
export function useLabCreate() {
  const router = useRouter()
  const params = useParams()
  const nanoId = params?.nanoId as string
  const createTemplate = useCreateTemplate()
  // Un segundo clic mientras se está creando no debe crear otro documento: el estado de React tarda un ciclo en reflejarse, por eso es un ref.
  const creating = useRef(false)

  const createDocument = async (name: string, kind: TemplateKind, description: string): Promise<string> => {
    const { template } = await createTemplate.mutateAsync({
      nombre: name,
      descripcion: description,
      categoria: CATEGORY_BY_KIND[kind],
      tipo: kind,
      generationStrategy: "unico",
      ...buildInitialDocument(kind),
    })
    router.push(`/w/${nanoId}/lab/${template.nanoId}`)
    return template.nanoId
  }

  /** Desde el cuadro del asistente. */
  const createFromPrompt = async ({ prompt, kind, model, skills, attachments }: ComposerSubmit) => {
    if (creating.current) return
    creating.current = true
    useWorkspaceGuideStore.getState().mark(nanoId, "aiExplored")
    const name = prompt.length > 60 ? `${prompt.slice(0, 57).trimEnd()}…` : prompt
    try {
      const documentNanoId = await createDocument(name, kind ?? DEFAULT_TEMPLATE_KIND, prompt)
      LabConversationStorageService.add({ title: name, prompt, kind, model, skills, attachments, documentNanoId })
      sileo.info({ title: "Documento creado", description: "El asistente aún no redacta el contenido: puedes armarlo en el lienzo." })
    } catch (err) {
      sileo.error({ title: "No se pudo crear el documento", description: getApiErrorMessage(err, "Intenta nuevamente.") })
    } finally {
      creating.current = false
    }
  }

  /** Desde el modal de "Crear en blanco". Devuelve si se pudo crear. */
  const createFromConfig = async (config: PageSetupConfig): Promise<boolean> => {
    if (creating.current) return false
    creating.current = true
    try {
      const { template } = await createTemplate.mutateAsync({
        nombre: config.title,
        descripcion: `Configurado en tamaño ${config.pageSize.toUpperCase()} (${config.orientation === "portrait" ? "vertical" : "horizontal"}).`,
        categoria: config.category,
        tipo: config.kind,
        generationStrategy: config.generationStrategy,
        ...buildInitialDocument(config.kind, { pageSize: config.pageSize, orientation: config.orientation, margins: config.margins }),
      })
      router.push(`/w/${nanoId}/lab/${template.nanoId}`)
      return true
    } catch (err) {
      sileo.error({ title: "No se pudo crear el documento", description: getApiErrorMessage(err, "Intenta nuevamente.") })
      return false
    } finally {
      creating.current = false
    }
  }

  return { createFromPrompt, createFromConfig }
}
