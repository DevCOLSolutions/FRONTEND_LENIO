"use client"

import { TextProps } from "@/types/builderTemplate/node/template-node-props"
import RichTextEditor from "./rich-text-editor"
import { MousePointerClick } from "lucide-react"

interface TextFieldsProps {
    props: TextProps
    onChange: (props: Partial<TextProps>) => void
}

export default function TextFields({ props, onChange }: TextFieldsProps) {
    return (
        <div className="flex flex-col gap-3">
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <MousePointerClick className="mt-0.5 size-4 shrink-0" />
                Haz doble clic sobre el bloque para escribir. Selecciona texto para dar formato.
            </p>
            <RichTextEditor
                value={props.value}
                onChange={(html) => onChange({ value: html })}
                minRows={4}
                placeholder="Escribe aquí o edita directo en el documento..."
            />
        </div>
    )
}
