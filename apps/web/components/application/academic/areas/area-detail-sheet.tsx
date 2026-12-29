"use client"

import type { ReactNode } from "react"
import { Pencil } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@workspace/ui/components/sheet"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import type { AreaEvaluation } from "@/types/area-evaluation"
import type { AreaItem } from "@/types/curriculum"
import { AreaEvaluationSection } from "./area-evaluation-section"
import { AreaIcon } from "./area-icon"
import { AreaLeaderSelect } from "./area-leader-select"

interface AreaDetailSheetProps {
    area: AreaItem
    evaluation: AreaEvaluation | undefined
    year: { id: string; name: string } | undefined
    canManage: boolean
    onEdit: () => void
    onClose: () => void
}

/** Toda la información de un área: qué trabaja, quién la dirige, cómo evalúa y sus asignaturas. */
export function AreaDetailSheet({ area, evaluation, year, canManage, onEdit, onClose }: AreaDetailSheetProps) {
    const { data: members = [] } = useWorkspaceMembers()
    const leader = members.find((m) => m.userId === evaluation?.leaderUserId)
    const subjects = [...new Set(area.subjects.filter((s) => s.academicYearPublicId === year?.id).map((s) => s.name))]

    return (
        <Sheet open onOpenChange={(open) => !open && onClose()}>
            <SheetContent side="right" className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
                <SheetHeader className="flex-row items-center gap-4 border-b border-border p-5 pr-12">
                    <AreaIcon area={area} />
                    <div className="min-w-0 space-y-1.5">
                        <SheetTitle className="text-base leading-snug">{area.name}</SheetTitle>
                        <SheetDescription className="flex flex-wrap items-center gap-2">
                            <Badge variant={area.isRequired ? "success" : "secondary"}>{area.isRequired ? "Obligatoria" : "Optativa"}</Badge>
                            {area.code && <span className="text-xs">Código {area.code}</span>}
                        </SheetDescription>
                    </div>
                </SheetHeader>

                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
                    <Block title="De qué trata">
                        <p className="text-sm text-muted-foreground">{area.description || "Aún no tiene descripción."}</p>
                    </Block>

                    {evaluation && canManage && <AreaLeaderSelect areaId={area.id} leaderUserId={evaluation.leaderUserId} />}
                    {evaluation && !canManage && (
                        <Block title="Jefe de área">
                            <p className="text-sm text-muted-foreground">{leader ? leader.fullName || leader.email : "Sin jefe de área"}</p>
                        </Block>
                    )}

                    {evaluation && year && <AreaEvaluationSection key={year.id} evaluation={evaluation} year={year} />}

                    {year && (
                        <Block title={`Asignaturas en ${year.name}`}>
                            {subjects.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Aún no tiene asignaturas en este año.</p>
                            ) : (
                                <ul className="flex flex-wrap gap-2">
                                    {subjects.map((name) => (
                                        <li key={name}>
                                            <Badge variant="outline">{name}</Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Block>
                    )}
                </div>

                {canManage && (
                    <SheetFooter className="border-t border-border p-5">
                        <Button onClick={onEdit}>
                            <Pencil className="size-4" />
                            Editar área
                        </Button>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-1.5">
            <h3 className="text-sm font-medium">{title}</h3>
            {children}
        </section>
    )
}
