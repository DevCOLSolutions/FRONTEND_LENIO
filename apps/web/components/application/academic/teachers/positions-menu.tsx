"use client"

import { useState } from "react"
import { ChevronDown, Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { useSetMemberPositions } from "@/hooks/academic/use-positions"
import { positionsText, SCHOOL_POSITIONS, type SchoolPosition } from "@/lib/academic/positions"
import { getApiErrorMessage } from "@/lib/api/translator"

interface PositionsMenuProps {
    userId: string
    name: string
    positions: SchoolPosition[]
}

/** Los cargos de una persona: puede tener varios. Se guardan juntos al cerrar el menú. */
export function PositionsMenu({ userId, name, positions }: PositionsMenuProps) {
    const setPositions = useSetMemberPositions()
    const [draft, setDraft] = useState<SchoolPosition[] | null>(null)
    const chosen = draft ?? positions

    const save = async () => {
        const hasChanges = draft && (draft.length !== positions.length || draft.some((p) => !positions.includes(p)))
        if (!hasChanges) return setDraft(null)
        try {
            await setPositions.mutateAsync({ userId, positions: draft })
            sileo.success({ title: "Guardamos los cargos", description: `${name}: ${positionsText(draft) || "sin cargo"}.` })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar los cargos", description: getApiErrorMessage(err) })
        } finally {
            setDraft(null)
        }
    }

    return (
        <DropdownMenu onOpenChange={(open) => (open ? setDraft(positions) : void save())}>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full max-w-64 justify-between font-normal" disabled={setPositions.isPending} aria-label={`Cargos de ${name}`}>
                    <span className={chosen.length > 0 ? "truncate" : "text-muted-foreground"}>{positionsText(chosen) || "Sin cargo"}</span>
                    {setPositions.isPending ? <Loader2 className="size-4 animate-spin" /> : <ChevronDown className="size-4 text-muted-foreground" />}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-80">
                {SCHOOL_POSITIONS.map((p) => (
                    <DropdownMenuCheckboxItem
                        key={p.id}
                        checked={chosen.includes(p.id)}
                        onSelect={(e) => e.preventDefault()}
                        onCheckedChange={(checked) => setDraft(checked ? [...chosen, p.id] : chosen.filter((c) => c !== p.id))}
                    >
                        <span className="grid gap-0.5">
                            <span className="text-sm text-foreground">{p.label}</span>
                            <span className="text-xs text-muted-foreground">{p.description}</span>
                        </span>
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
