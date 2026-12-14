"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

const NO_PERIOD = "none"

interface NewPlanDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    periods: { id: string; name: string }[]
    suggestedTitle: string
    isPending?: boolean
    onCreate: (input: { title: string; periodId: string | null; periodName: string | null }) => void
}

function NewPlanForm({ periods, suggestedTitle, isPending, onCreate, onCancel }: Omit<NewPlanDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
    const [title, setTitle] = useState(suggestedTitle)
    const [periodId, setPeriodId] = useState(NO_PERIOD)

    const submit = (event: React.FormEvent) => {
        event.preventDefault()
        const period = periods.find((p) => p.id === periodId)
        onCreate({ title: title.trim(), periodId: period?.id ?? null, periodName: period?.name ?? null })
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="plan-title">Nombre de la planeación</Label>
                <Input id="plan-title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
            </div>
            <div className="space-y-2">
                <Label htmlFor="plan-period">Periodo</Label>
                <Select value={periodId} onValueChange={setPeriodId}>
                    <SelectTrigger id="plan-period" className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={NO_PERIOD}>Sin periodo</SelectItem>
                        {periods.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                                {p.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={isPending || title.trim() === ""}>
                    {isPending && <Loader2 className="size-4 animate-spin" />}
                    Crear planeación
                </Button>
            </DialogFooter>
        </form>
    )
}

export function NewPlanDialog({ open, onOpenChange, ...rest }: NewPlanDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nueva planeación</DialogTitle>
                    <DialogDescription>Se crea con el formato de planeación de esta clase, lista para diligenciar.</DialogDescription>
                </DialogHeader>
                {/* Se monta solo con el diálogo abierto, así el formulario siempre arranca limpio. */}
                <NewPlanForm {...rest} onCancel={() => onOpenChange(false)} />
            </DialogContent>
        </Dialog>
    )
}
