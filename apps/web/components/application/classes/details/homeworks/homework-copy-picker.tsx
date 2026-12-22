"use client"

import { Checkbox } from "@workspace/ui/components/checkbox"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { lenioPalette } from "@/lib/palette"
import type { Clase } from "@/types/classes"

export const classKey = (clase: Clase) => clase.id || clase.nanoId

interface HomeworkCopyPickerProps {
    classes: Clase[]
    value: string[]
    onChange: (ids: string[]) => void
}

/** Clases donde también se creará la tarea, con su color e ícono para no confundir las que se llaman parecido. */
export function HomeworkCopyPicker({ classes, value, onChange }: HomeworkCopyPickerProps) {
    return (
        <ul className="max-h-48 divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {classes.map((c) => {
                const id = classKey(c)
                const color = lenioPalette.find((p) => p.id === c.paletteId || p.hex === c.colorHex)?.hex ?? c.colorHex ?? lenioPalette[0]?.hex
                return (
                    <li key={id}>
                        <label className="flex cursor-pointer select-none items-center gap-3 px-3 py-2 text-sm hover:bg-muted/40">
                            <Checkbox checked={value.includes(id)} onCheckedChange={(on) => onChange(on === true ? [...value, id] : value.filter((x) => x !== id))} />
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-md text-white [&_*]:!text-white" style={{ backgroundColor: color }} aria-hidden="true">
                                <WorkspaceIcon iconId={c.iconId} size={14} />
                            </span>
                            <span className="min-w-0 flex-1 break-words">{c.nombre}</span>
                        </label>
                    </li>
                )
            })}
        </ul>
    )
}
