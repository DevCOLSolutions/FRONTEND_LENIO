"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

interface AddInlineProps {
    /** Texto del botón, por ejemplo «Otro grado». */
    label: string
    placeholder: string
    initial?: string
    maxLength: number
    onAdd: (name: string) => void
    /** Empieza con el campo abierto; `onClose` avisa cuando termina. */
    isOpen?: boolean
    onClose?: () => void
}

/** Un botón que se vuelve un campo para escribir el nombre y agregarlo sin salir de la lista. */
export function AddInline({ label, placeholder, initial = "", maxLength, onAdd, isOpen = false, onClose }: AddInlineProps) {
    const [name, setName] = useState<string | null>(isOpen ? initial : null)
    const close = () => {
        setName(null)
        onClose?.()
    }

    if (name === null)
        return (
            <Button type="button" variant="ghost" size="sm" onClick={() => setName(initial)}>
                <Plus className="size-4" />
                {label}
            </Button>
        )

    const add = () => {
        if (name.trim()) onAdd(name.trim())
        close()
    }

    return (
        <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
                e.preventDefault()
                add()
            }}
        >
            <Input
                autoFocus
                value={name}
                maxLength={maxLength}
                placeholder={placeholder}
                aria-label={placeholder}
                className="h-8 w-52"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && close()}
            />
            <Button type="submit" size="sm" disabled={!name.trim()}>
                Agregar
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={close}>
                Cancelar
            </Button>
        </form>
    )
}
