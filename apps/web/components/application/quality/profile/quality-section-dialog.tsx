"use client"

import { useMemo, useState } from "react"
import { Loader2, Plus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useAllQualityExternalDocuments } from "@/hooks/quality/use-quality-external"
import { useSaveQualitySection } from "@/hooks/quality/use-quality-profile"
import { getApiErrorMessage } from "@/lib/api/translator"
import { processOptions } from "@/lib/quality-documents"
import { MAX_PROFILE_LINES, PROFILE_SECTIONS, emptyLine, linesFrom, linesToSave, moveLine, type ProfileLine } from "@/lib/quality-profile"
import type { QualityProfileItem, QualityProfileLink, QualityProfileSection } from "@/types/quality-profile"
import { QualitySectionLine } from "./quality-section-line"

interface SectionDialogProps {
    section: QualityProfileSection
    processId: string
    items: QualityProfileItem[]
    onClose: () => void
}

/** Edita una sola parte de la ficha, línea por línea. */
export function QualitySectionDialog({ section, processId, items, onClose }: SectionDialogProps) {
    const { title, hint, connection } = PROFILE_SECTIONS[section]
    const [lines, setLines] = useState<ProfileLine[]>(() => {
        const saved = linesFrom(items)
        return saved.length > 0 ? saved : [emptyLine("first")]
    })
    const save = useSaveQualitySection()
    const { data: processes } = useQualityProcesses(false)
    const { data: documents } = useAllQualityExternalDocuments(section === "Requirement")

    // Lo que ya estaba enlazado y se retiró sigue en la lista, para no perderlo al guardar
    const groups = useMemo(() => {
        const linked = items.flatMap((i) => (i.process && !i.isFromOther ? [{ ...i.process, code: null, isMain: false }] : []))
        return processOptions(processes ?? [], linked)
            .map((group) => ({ ...group, options: group.options.filter((option) => option.publicId !== processId) }))
            .filter((group) => group.options.length > 0)
    }, [processes, items, processId])
    const externals = useMemo(() => {
        const linked = items.flatMap((i) => i.externalDocument ?? [])
        const live = (documents ?? []).filter((d) => !d.isRetired)
        return [...live, ...linked.filter((l) => !live.some((d) => d.publicId === l.publicId))].map(({ publicId, name }: Pick<QualityProfileLink, "publicId" | "name">) => ({ publicId, name }))
    }, [documents, items])

    const change = (id: string, patch: Partial<ProfileLine>) => setLines((all) => all.map((line) => (line.id === id ? { ...line, ...patch } : line)))
    const isFull = lines.length >= MAX_PROFILE_LINES
    const add = () => !isFull && setLines((all) => [...all, emptyLine(crypto.randomUUID())])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync({ processId, section, items: linesToSave(lines) })
            sileo.success({ title: `Guardamos ${title.toLowerCase()}` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
            <DialogContent className="sm:max-w-xl">
                <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{hint}</DialogDescription>
                    </DialogHeader>
                    <div className="-mx-1 max-h-[55vh] space-y-3 overflow-y-auto px-1 py-1">
                        <ol className="space-y-3">
                            {lines.map((line, index) => (
                                <QualitySectionLine
                                    key={line.id}
                                    line={line}
                                    section={section}
                                    number={index + 1}
                                    isLast={index === lines.length - 1}
                                    groups={groups}
                                    externals={externals}
                                    onChange={(patch) => change(line.id, patch)}
                                    onMove={(step) => setLines((all) => moveLine(all, index, step))}
                                    onRemove={() => setLines((all) => all.filter((l) => l.id !== line.id))}
                                    onEnter={add}
                                />
                            ))}
                        </ol>
                        <Button type="button" variant="outline" size="sm" onClick={add} disabled={isFull}>
                            <Plus className="size-4" />
                            Agregar línea
                        </Button>
                        {connection && items.some((i) => i.isFromOther) && (
                            <p className="text-xs text-muted-foreground">Lo que anotaron otros procesos se cambia en la ficha de cada uno.</p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={save.isPending}>
                            {save.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
