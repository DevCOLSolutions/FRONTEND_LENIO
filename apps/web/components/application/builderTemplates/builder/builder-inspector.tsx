import type { TemplateKind } from "@/types/builderTemplate/template"
import InspectorContainer from "../inspector/inspector-container"

interface BuilderInspectorProps {
    soloLectura?: boolean
    templateName: string
    templateKind?: TemplateKind
    onChangeKind: (kind: TemplateKind) => void
    onRenameTemplate: (nombre: string) => void
}

export default function BuilderInspector({ soloLectura, templateName, templateKind, onChangeKind, onRenameTemplate }: BuilderInspectorProps) {
    return (
        <div className="w-96 border-l flex flex-col shrink-0 bg-background">
            <div className="h-12 border-b flex items-center px-4">
                <span className="text-sm font-semibold">Inspector</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                <InspectorContainer soloLectura={soloLectura} templateName={templateName} templateKind={templateKind} onChangeKind={onChangeKind} onRenameTemplate={onRenameTemplate} />
            </div>
        </div>
    )
}