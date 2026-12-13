"use client"

import { TextProps } from "@/types/builderTemplate/node/template-node-props"
import { Label } from "@workspace/ui/components/label"
import RichTextEditor from "./rich-text-editor"
import { MousePointerClick } from "lucide-react"

interface TextFieldsProps {
    props: TextProps
    onChange: (props: Partial<TextProps>) => void
}

export default function TextFields({ props, onChange }: TextFieldsProps) {
    return (
        <div className="flex flex-col gap-3">
            {/* Canvas editing hint */}
            <div className="flex items-start gap-2 px-2 py-1.5 rounded-md bg-primary/5 border border-primary/20">
                <MousePointerClick className="size-3.5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-primary/80 leading-snug">
                    Haz clic directamente sobre el bloque en el canvas para escribir. Selecciona texto para dar formato.
                </p>
            </div>

            <div className="flex flex-col gap-1">
                <Label className="text-xs">Contenido (editor alternativo)</Label>
                <RichTextEditor
                    value={props.value}
                    onChange={(html) => onChange({ value: html })}
                    minRows={4}
                    placeholder="Escribe aqui o edita directo en el canvas..."
                />
            </div>
        </div>
    )
}