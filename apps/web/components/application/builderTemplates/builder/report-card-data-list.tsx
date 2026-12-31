"use client"

import { Plus } from "lucide-react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { REPORT_CARD_VARIABLES } from "@/lib/builderTemplate/report-card/report-card-variables"
import InspectorSection from "../inspector/inspector-section"

/** Datos que el boletín llena solo: un clic agrega el texto ya escrito. */
export default function ReportCardDataList() {
    const insertarSubarbol = useTemplateBuilderStore((s) => s.insertarSubarbol)
    return (
        <InspectorSection title="Datos que se llenan solos" defaultOpen>
            <p className="mb-2 text-xs text-muted-foreground">Agrégalos con un clic, o escribe la palabra entre llaves en cualquier texto: {"{{estudiante}}"}.</p>
            <div className="flex flex-wrap gap-1.5">
                {REPORT_CARD_VARIABLES.map(({ key, label }) => (
                    <button
                        key={key}
                        type="button"
                        title={`{{${key}}}`}
                        onClick={() => insertarSubarbol(createNode("text", { props: { value: `<b>${label}:</b> {{${key}}}` }, style: { fontSize: 11 } }))}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                    >
                        <Plus className="size-3 text-muted-foreground" aria-hidden="true" />
                        {label}
                    </button>
                ))}
            </div>
        </InspectorSection>
    )
}
