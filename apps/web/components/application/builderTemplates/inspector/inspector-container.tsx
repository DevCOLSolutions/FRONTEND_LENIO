"use client"

import React from "react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { encontrarNodo } from "@/lib/builderTemplate/template-tree"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import DocumentSetupInspector from "./document-setup-inspector"
import TextFields from "./fields/text-fields"
import TextPresets from "./fields/text-presets"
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
import ChoiceFields from "./fields/choice-fields"
import TrueFalseFields from "./fields/true-false-fields"
import ClozeFields from "./fields/cloze-fields"
import LinesFields from "./fields/lines-fields"
import CalloutFields from "./fields/callout-fields"
import NotasPeriodoFields from "./fields/notas-periodo-fields"
import BlockStyleInspector from "./fields/block-style-inspector"
import { Button } from "@workspace/ui/components/button"
import { Trash2, Copy, BookmarkPlus } from "lucide-react"
import InspectorSection from "./inspector-section"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { SectionNode } from "@/types/builderTemplate/template-node"

interface InspectorContainerProps {
  soloLectura?: boolean
  templateName: string
  templateKind?: TemplateKind
  onChangeKind: (kind: TemplateKind) => void
  onRenameTemplate: (nombre: string) => void
}

export default function InspectorContainer({ soloLectura, templateName, templateKind, onChangeKind, onRenameTemplate }: InspectorContainerProps) {
  const root = useTemplateBuilderStore((s) => s.root)
  const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
  const actualizarPropsNodo = useTemplateBuilderStore((s) => s.actualizarPropsNodo)
  const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)
  const eliminarNodoSeleccionado = useTemplateBuilderStore((s) => s.eliminarNodoSeleccionado)
  const duplicarNodo = useTemplateBuilderStore((s) => s.duplicarNodo)
  const abrirModalGuardarSeccion = useTemplateBuilderStore((s) => s.abrirModalGuardarSeccion)

  const nodo = root && selectedNodeId ? encontrarNodo(root, selectedNodeId) : null

  if (!nodo) {
    return <DocumentSetupInspector soloLectura={soloLectura} templateName={templateName} templateKind={templateKind} onChangeKind={onChangeKind} onRenameTemplate={onRenameTemplate} />
  }

  const def = TEMPLATE_NODE_DEFINITIONS[nodo.type]
  const Icon = def.icon

  const handleDuplicate = () => {
    if (nodo) duplicarNodo(nodo.id)
  }

  const handleDelete = () => {
    eliminarNodoSeleccionado()
  }

  return (
    <div className="flex flex-col">
      {/* Node Header & Actions */}
      <div className="mb-2 flex h-14 items-center justify-between gap-2 rounded-xl bg-muted/30 px-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground shadow-xs">
            <Icon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{def.displayName}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {nodo.type === "section" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-primary hover:bg-primary/10 hover:text-primary"
              title="Guardar sección en biblioteca"
              onClick={() => abrirModalGuardarSeccion(nodo as SectionNode)}
            >
              <BookmarkPlus className="size-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground"
            title="Duplicar componente"
            onClick={handleDuplicate}
          >
            <Copy className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            title="Eliminar componente (Supr)"
            onClick={handleDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {nodo.type === "section" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => abrirModalGuardarSeccion(nodo as SectionNode)}
          className="mb-2 w-full text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5 hover:border-primary shadow-2xs"
        >
          <BookmarkPlus className="size-4" />
          Guardar Sección en Biblioteca
        </Button>
      )}

      {/* Contenido y opciones propias del bloque */}
      <InspectorSection title="Contenido">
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
          <ImageFields nodeId={nodo.id} props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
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
        {nodo.type === "choice" && (
          <ChoiceFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "trueFalse" && (
          <TrueFalseFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "cloze" && (
          <ClozeFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "lines" && (
          <LinesFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "callout" && (
          <CalloutFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "notasPeriodo" && (
          <NotasPeriodoFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
        {nodo.type === "codigoNumeracion" && (
          <CodigoNumeracionFields props={nodo.props} onChange={(props) => actualizarPropsNodo(nodo.id, props)} />
        )}
      </InspectorSection>

      {/* Estilos del Bloque: Alineación, Tipografía, Bordes a todo el bloque */}
      <BlockStyleInspector
        node={nodo}
        typographyExtra={nodo.type === "text" ? <TextPresets node={nodo} /> : undefined}
        onUpdateStyle={(style) => actualizarStyleNodo(nodo.id, style)}
        onUpdateProps={(props) => actualizarPropsNodo(nodo.id, props)}
      />
    </div>
  )
}