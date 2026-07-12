"use client"

import { useEffect } from "react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"

import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { obtenerBorradorActivo, obtenerVersionPublicada } from "@/lib/builderTemplate/template-version-rules"
import { MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import BuilderToolbar from "./builder-toolbar"
import BuilderSidebar from "./builder-sidebar"
import BuilderCanvas from "./builder-canvas"
import BuilderInspector from "./builder-inspector"
import { useTemplate } from "@/hooks/builderTemplate/use-template"
import { useTemplateVersions } from "@/hooks/builderTemplate/use-template-versions"
import { useSaveDraft } from "@/hooks/builderTemplate/use-save-draft"
import { usePublishVersion } from "@/hooks/builderTemplate/use-publish-version"
import TemplateRenderer from "../renderer/template-renderer"
interface BuilderContainerProps {
    templateNanoId: string
}

export default function BuilderContainer({ templateNanoId }: BuilderContainerProps) {
    const { data: template, isLoading: isLoadingTemplate } = useTemplate(templateNanoId)
    const { data: versionesData, isLoading: isLoadingVersions } = useTemplateVersions(template?.id ?? "")

    const {
        root,
        page,
        selectedNodeId,
        zoom,
        cargarVersion,
        setZoom,
        undo,
        showGrid, // ← agregar
        redo,
        puedeDeshacer,
        puedeRehacer,
    } = useTemplateBuilderStore()

    const saveDraft = useSaveDraft()
    const publishVersion = usePublishVersion(template?.id ?? "")

    // Carga el borrador activo (o crea uno vacío en memoria si no existe) al entrar al builder
    useEffect(() => {
        if (!template || root) return
        if (isLoadingVersions) return // ← el ajuste clave: espera a que termine de cargar

        const versiones = versionesData?.items ?? []
        const borrador = obtenerBorradorActivo(versiones)
        const publicada = obtenerVersionPublicada(versiones)

        if (borrador) {
            cargarVersion({ templateId: template.id, versionId: borrador.id, root: borrador.root, page: borrador.page, variables: borrador.variables })
        } else if (publicada) {
            cargarVersion({ templateId: template.id, versionId: "nuevo", root: publicada.root, page: publicada.page, variables: publicada.variables })
        } else {
            cargarVersion({ templateId: template.id, versionId: "nuevo", root: createNode("section"), page: { tamano: "carta", margenes: MARGENES_DEFAULT }, variables: [] })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [template, versionesData, isLoadingVersions])

    const handleGuardar = () => {
        if (!root || !template) return
        saveDraft.mutate({
            templateId: template.id,
            root,
            page,
            variables: useTemplateBuilderStore.getState().variables,
        })
    }

    const handlePublicar = () => {
        const { versionId } = useTemplateBuilderStore.getState()
        if (!template || !versionId || versionId === "nuevo") return
        publishVersion.mutate(versionId) // ← antes: publishVersion.mutate({ templateId: template.id, versionId })
    }

    if (!template || isLoadingVersions || !root) {
        return <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">Cargando...</div>
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <BuilderToolbar
                nombreTemplate={template.nombre}
                zoom={zoom}
                puedeDeshacer={puedeDeshacer()}
                puedeRehacer={puedeRehacer()}
                guardando={saveDraft.isPending}
                onUndo={undo}
                onRedo={redo}
                onZoomIn={() => setZoom(zoom + 0.1)}
                onZoomOut={() => setZoom(zoom - 0.1)}
                onPreview={() => { }}
                onGuardar={handleGuardar}
                onPublicar={handlePublicar}
            />
            <div className="flex flex-1 overflow-hidden min-h-0">
                <BuilderSidebar />
                <BuilderCanvas page={page} zoom={zoom} showGrid={showGrid}>
                    <TemplateRenderer node={root} />
                </BuilderCanvas>
                <BuilderInspector selectedNodeId={selectedNodeId} />
            </div>
        </div>
    )
}