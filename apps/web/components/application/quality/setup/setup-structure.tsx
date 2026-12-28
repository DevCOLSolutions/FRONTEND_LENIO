"use client"

import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { emptyGroup, emptyProcess, type DraftGroup } from "@/lib/quality-setup"

export function SetupStructure({ draft, onChange }: { draft: DraftGroup[]; onChange: (draft: DraftGroup[]) => void }) {
    const change = (id: string, patch: Partial<DraftGroup>) => onChange(draft.map((g) => (g.id === id ? { ...g, ...patch } : g)))

    return (
        <div className="space-y-4">
            {draft.map((group) => (
                <section key={group.id} className="space-y-2 rounded-lg border border-border bg-card p-4">
                    <DraftRow item={group} label="macroproceso" className="font-medium" onChange={(patch) => change(group.id, patch)} />
                    {group.included && (
                        <div className="space-y-2 pl-7">
                            {group.processes.map((process) => (
                                <DraftRow
                                    key={process.id}
                                    item={process}
                                    label="proceso"
                                    onChange={(patch) =>
                                        change(group.id, { processes: group.processes.map((p) => (p.id === process.id ? { ...p, ...patch } : p)) })
                                    }
                                />
                            ))}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => change(group.id, { processes: [...group.processes, emptyProcess(crypto.randomUUID())] })}
                            >
                                <Plus className="size-4" />
                                Agregar proceso
                            </Button>
                        </div>
                    )}
                </section>
            ))}
            {draft.length === 0 && <p className="text-sm text-muted-foreground">Agrega tu primer macroproceso, por ejemplo «Procesos misionales». También puedes seguir y hacerlo después.</p>}
            <Button variant="outline" onClick={() => onChange([...draft, emptyGroup(crypto.randomUUID())])}>
                <Plus className="size-4" />
                Agregar macroproceso
            </Button>
        </div>
    )
}

interface DraftRowProps {
    item: { id: string; name: string; included: boolean }
    label: string
    className?: string
    onChange: (patch: { name?: string; included?: boolean }) => void
}

function DraftRow({ item, label, className, onChange }: DraftRowProps) {
    return (
        <div className="flex items-center gap-3">
            <Checkbox
                checked={item.included}
                onCheckedChange={(checked) => onChange({ included: checked === true })}
                aria-label={`Incluir ${item.name || `el ${label}`}`}
            />
            <Input
                value={item.name}
                maxLength={150}
                disabled={!item.included}
                placeholder={`Nombre del ${label}`}
                aria-label={`Nombre del ${label}`}
                autoFocus={item.name === "" && item.included}
                onChange={(e) => onChange({ name: e.target.value })}
                className={cn("flex-1", className)}
            />
        </div>
    )
}
