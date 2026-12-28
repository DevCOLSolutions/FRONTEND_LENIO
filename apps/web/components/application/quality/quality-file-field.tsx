"use client"

import { useRef } from "react"
import { Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

interface FileFieldProps {
    label: string
    file: File | undefined
    /** Qué pasa si no se elige ninguno. */
    emptyText: string
    onChange: (file: File | undefined) => void
}

/** Elige un archivo para guardarlo en Quality. */
export function QualityFileField({ label, file, emptyText, onChange }: FileFieldProps) {
    const input = useRef<HTMLInputElement>(null)
    return (
        <div className="flex items-center gap-3">
            <input
                ref={input}
                type="file"
                hidden
                aria-label={label}
                onChange={(e) => {
                    onChange(e.target.files?.[0])
                    e.target.value = ""
                }}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
                <Upload className="size-4" />
                {file ? "Cambiar archivo" : "Subir archivo"}
            </Button>
            <p className="min-w-0 text-xs break-words text-muted-foreground">{file ? file.name : emptyText}</p>
        </div>
    )
}
