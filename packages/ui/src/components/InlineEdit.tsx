"use client"

import { useState, useEffect, useRef, useTransition, ComponentPropsWithoutRef } from "react"
import { Pencil, Loader2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

type ValidTag = "span" | "p" | "h1" | "h2" | "h3" | "h4"

type InlineEditProps<T extends ValidTag = ValidTag> = {
    value: string
    onSave: (value: string) => Promise<void> | void
    as?: T
    inputClassName?: string
    placeholder?: string
    multiline?: boolean
    onError?: (error: unknown) => void
} & Omit<ComponentPropsWithoutRef<T>, "onSave" | "as">

export function InlineEdit({
    value,
    onSave,
    as: Tag = "span",
    className,
    inputClassName,
    placeholder = "Editar...",
    multiline = false,
    onError,
    ...props
}: InlineEditProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(value)
    const [isSaving, startTransition] = useTransition()
    const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)

    const startEditing = () => {
        if (isSaving || isEditing) return
        setDraft(value)
        setIsEditing(true)
    }

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus()
            inputRef.current?.select()
            if (multiline && inputRef.current) {
                const length = inputRef.current.value.length
                inputRef.current.setSelectionRange(length, length)
            }
        }
    }, [isEditing, multiline])

    const commit = async () => {
        const trimmed = draft.trim()

        if (!trimmed) {
            cancel()
            return
        }

        if (trimmed !== value) {
            startTransition(async () => {
                try {
                    await onSave(trimmed)
                    setIsEditing(false)
                } catch (error) {
                    setDraft(value)
                    setIsEditing(false)
                    onError?.(error)
                }
            })
        } else {
            setIsEditing(false)
        }
    }

    const cancel = () => {
        setDraft(value)
        setIsEditing(false)
    }

    // Guardamos el input/textarea en una constante para insertarlo limpiamente dentro del Tag contenedor
    const renderInput = () => {
        const InputTag = multiline ? "textarea" : "input"
        return (
            <InputTag
                ref={inputRef}
                value={draft}
                disabled={isSaving}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commit}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        if (!multiline || e.ctrlKey || e.metaKey) {
                            e.preventDefault()
                            commit()
                        }
                    }
                    if (e.key === "Escape") {
                        e.preventDefault()
                        cancel()
                    }
                }}
                placeholder={placeholder}
                className={cn(
                    "bg-transparent outline-none border-none resize-none p-0 m-0 w-full focus:ring-0",
                    // Forzamos herencia tipográfica estricta para evitar variaciones de píxeles
                    "font-[inherit] text-[inherit] font-normal leading-[inherit] tracking-[inherit]",
                    inputClassName
                )}
            />
        )
    }

    return (
        <Tag
            {...(props as React.HTMLAttributes<HTMLElement>)}
            role="button"
            tabIndex={isEditing ? -1 : 0} // Desactiva el foco del contenedor si ya estás editando
            aria-label={`Editar: ${value || placeholder}`}
            onClick={startEditing}
            onKeyDown={(e: React.KeyboardEvent) => {
                if (!isEditing && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault()
                    startEditing()
                }
            }}
            // Mantenemos siempre las mismas clases de altura, padding y estructura flex
            className={cn(
                "group inline-flex items-center rounded transition-colors outline-none w-full max-w-[40ch]",
                !isEditing && "cursor-text focus-visible:ring-2 focus-visible:ring-ring",
                isSaving && "opacity-60 pointer-events-none",
                className
            )}
        >
            <div className="flex-1 min-w-0 flex items-center">
                {isEditing ? (
                    renderInput()
                ) : (
                    <span className="truncate w-full block">
                        {value || <span className="text-muted-foreground italic">{placeholder}</span>}
                    </span>
                )}
            </div>

            {/* Icono / Spinner */}
            <div className="flex items-center shrink-0 min-h-[1.25em]">
                {isSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                ) : (
                    <>
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                )}
            </div>
        </Tag>
    )
}