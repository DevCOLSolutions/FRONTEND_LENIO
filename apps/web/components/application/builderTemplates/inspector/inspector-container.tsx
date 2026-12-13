"use client"

import React from "react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { encontrarNodo } from "@/lib/builderTemplate/template-tree"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import InspectorLayoutFields from "./inspector-layout-fields"
import DocumentSetupInspector from "./document-setup-inspector"
import TextFields from "./fields/text-fields"
import TitleFields from "./fields/title-fields"
import InputFields from "./fields/input-fields"
import TableFields from "./fields/table-fields"
import SignatureFields from "./fields/signature-fields"
import TextareaFields from "./fields/textarea-fields"
import CheckboxFields from "./fields/checkbox-fields"
import DateFields from "./fields/date-fields"
import ImageFields from "./fields/image-fields"
import QrFields from "./fields/qr-fields"
import SectionFields from "./fields/section-fields"
import { SpacerFields, DividerFields } from "./fields/spacer-divider-fields"
import SubtitleFields from "./fields/subtitle-fields"
import CodigoNumeracionFields from "./fields/codigo-numeracion-fields"
import BlockStyleInspector from "./fields/block-style-inspector"
import { Button } from "@workspace/ui/components/button"
import { Trash2, Copy, BookmarkPlus } from "lucide-react"
import { SectionNode } from "@/types/builderTemplate/template-node"

export default function InspectorContainer() {
  const root = useTemplateBuilderStore((s) => s.root)
  const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
  const actualizarPlacementNodo = useTemplateBuilderStore((s) => s.actualizarPlacementNodo)
  const actualizarPropsNodo = useTemplateBuilderStore((s) => s.actualizarPropsNodo)
  const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)
  const eliminarNodoSeleccionado = useTemplateBuilderStore((s) => s.eliminarNodoSeleccionado)
  const copiarNodo = useTemplateBuilderStore((s) => s.copiarNodo)
  const pegarNodo = useTemplateBuilderStore((s) => s.pegarNodo)
  const abrirModalGuardarSeccion = useTemplateBuilderStore((s) => s.abrirModalGuardarSeccion)

  const nodo = root && selectedNodeId ? encontrarNodo(root, selectedNodeId) : null

  if (!nodo) {
    return <DocumentSetupInspector />
  }

  const def = TEMPLATE_NODE_DEFINITIONS[nodo.type]
  const Icon = def.icon

  const handleDuplicate = () => {
    if (!nodo || !root) return
    copiarNodo(nodo.id)
    pegarNodo(root.id)
  }

  const handleDelete = () => {
    eliminarNodoSeleccionado()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Node Header & Actions */}
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded bg-slate-100 text-slate-700">
            <Icon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate text-slate-900">{def.displayName}</p>
            <p className="text-[10px] text-muted-foreground font-mono truncate">{nodo.id.slice(0, 8)}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {nodo.type === "section" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-primary hover:text-primary hover:bg-primary/10"
              title="Guardar sección en biblioteca"
              onClick={() => abrirModalGuardarSeccion(nodo as SectionNode)}
            >
              <BookmarkPlus className="size-3.5" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-slate-500 hover:text-slate-900"
            title="Duplicar componente"
            onClick={handleDuplicate}
          >
            <Copy className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-red-500 hover:text-red-700 hover:bg-red-50"
            title="Eliminar componente (Supr)"
            onClick={handleDelete}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {nodo.type === "section" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => abrirModalGuardarSeccion(nodo as SectionNode)}
          className="w-full text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5 hover:border-primary shadow-2xs"
        >
          <BookmarkPlus className="size-3.5" />
          Guardar Sección en Biblioteca
        </Button>
      )}

      {/* Grid Placement */}
      <InspectorLayoutFields
        placement={nodo.placement}
        onChange={(placement) => actualizarPlacementNodo(nodo.id, { ...nodo.placement, ...placement })}
      />

      {/* Specific Node Properties (Content, Options) */}
      <div className="flex flex-col gap-3">
        {nodo.type === "text" && (
          <TextFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "title" && (
          <TitleFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "subtitle" && (
          <SubtitleFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "input" && (
          <InputFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "textarea" && (
          <TextareaFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "checkbox" && (
          <CheckboxFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "date" && (
          <DateFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "table" && (
          <TableFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "signature" && (
          <SignatureFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "image" && (
          <ImageFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "qr" && (
          <QrFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "section" && (
          <SectionFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "spacer" && (
          <SpacerFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "divider" && (
          <DividerFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "codigoNumeracion" && (
          <CodigoNumeracionFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
      </div>

      <hr />

      {/* Estilos del Bloque: Alineación, Tipografía, Bordes a todo el bloque */}
      <BlockStyleInspector
        node={nodo}
        onUpdateStyle={(style) => actualizarStyleNodo(nodo.id, style)}
        onUpdateProps={(props) => actualizarPropsNodo(nodo.id, props)}
      />
    </div>
  )
}