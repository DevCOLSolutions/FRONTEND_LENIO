"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Check } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { usePlanningFormats } from "@/hooks/planning/use-class-planning"

interface ChooseFormatDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    currentTemplateId: string | null
    onChoose: (templateId: string) => void
    isPending?: boolean
}

/** Lista los formatos del docente para elegir con cuál se planea esta clase. */
export function ChooseFormatDialog({ open, onOpenChange, currentTemplateId, onChoose, isPending }: ChooseFormatDialogProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data: formats = [] } = usePlanningFormats()

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Formato de planeación</DialogTitle>
                    <DialogDescription>
                        Elige el formato con el que vas a planear esta clase. Cada planeación que crees usará este formato.
                    </DialogDescription>
                </DialogHeader>
                <ul className="max-h-80 space-y-2 overflow-y-auto">
                    {formats.map(({ template, isPublished }) => {
                        const selected = template.id === currentTemplateId
                        return (
                            <li key={template.id}>
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => onChoose(template.id)}
                                    className={cn(
                                        "flex w-full items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                                        selected && "border-primary bg-primary/5"
                                    )}
                                >
                                    <span className="min-w-0 flex-1 space-y-0.5">
                                        <span className="block truncate text-sm font-medium text-foreground">{template.nombre}</span>
                                        {template.descripcion && (
                                            <span className="line-clamp-2 block text-xs text-muted-foreground">{template.descripcion}</span>
                                        )}
                                    </span>
                                    {!isPublished && <Badge variant="secondary">Borrador</Badge>}
                                    {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                                </button>
                            </li>
                        )
                    })}
                </ul>
                <Button asChild variant="outline" className="h-10 w-full text-sm">
                    <Link href={`/w/${nanoId}/forms?crear=1`}>Crear un formato nuevo</Link>
                </Button>
            </DialogContent>
        </Dialog>
    )
}
