"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { usePlanningFormats } from "@/hooks/planning/use-class-planning"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { FormatList } from "./format-list"

interface ChooseFormatDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    currentTemplateId: string | null
    onChoose: (format: DocumentSummary) => void
    pendingId?: string | null
}

/** Cambiar el formato con el que se planea esta clase. */
export function ChooseFormatDialog({ open, onOpenChange, currentTemplateId, onChoose, pendingId }: ChooseFormatDialogProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data: formats = [] } = usePlanningFormats()

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Planeación</span>
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Cambiar de formato</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        Las planeaciones que ya hiciste se quedan como están.
                    </DialogDescription>
                </DialogHeader>
                <div className="h-72 overflow-y-auto px-2">
                    <FormatList formats={formats} selectedId={currentTemplateId} pendingId={pendingId} onChoose={onChoose} />
                </div>
                <DialogFooter className="sm:justify-between">
                    <Button asChild variant="ghost">
                        <Link href={`/w/${nanoId}/lab?crear=1`}>Crear otro formato</Link>
                    </Button>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
