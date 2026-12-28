"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Pencil } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { PROFILE_SECTIONS } from "@/lib/quality-profile"
import type { QualityProfileItem, QualityProfileSection } from "@/types/quality-profile"

interface ListProps {
    section: QualityProfileSection
    items: QualityProfileItem[]
    manages: boolean
    onSelect: (publicId: string) => void
    onEdit?: () => void
}

const LINK = "h-auto p-0 text-left text-xs font-normal whitespace-normal"

/** Una parte de la ficha. Las actividades van numeradas porque su orden importa. */
export function QualityProfileList({ section, items, manages, onSelect, onEdit }: ListProps) {
    const { title, connection } = PROFILE_SECTIONS[section]
    const { nanoId } = useParams<{ nanoId: string }>()
    return (
        <div className="min-w-0 rounded-lg border border-border p-4">
            <div className="flex min-h-7 items-center justify-between gap-2">
                <h4 className="text-xs text-muted-foreground">{title}</h4>
                {onEdit && (
                    <Button variant="ghost" size="icon-sm" aria-label={`Editar ${title.toLowerCase()}`} onClick={onEdit}>
                        <Pencil className="size-4" />
                    </Button>
                )}
            </div>
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin definir</p>
            ) : (
                <ol className="space-y-2">
                    {items.map((item, index) => (
                        <li key={index} className="space-y-0.5 text-sm break-words text-foreground">
                            {item.externalDocument && (
                                <p className="flex flex-wrap items-center gap-1.5">
                                    {manages ? (
                                        <Button asChild variant="link" className="h-auto p-0 text-left text-sm font-normal whitespace-normal">
                                            <Link href={`/w/${nanoId}/quality/external/${item.externalDocument.publicId}`}>{item.externalDocument.name}</Link>
                                        </Button>
                                    ) : (
                                        item.externalDocument.name
                                    )}
                                    <Badge variant="outline">{item.externalDocument.isRetired ? "Retirado" : "Externo"}</Badge>
                                </p>
                            )}
                            {item.text && (
                                <p>
                                    {section === "Activity" && `${index + 1}. `}
                                    {item.text}
                                </p>
                            )}
                            {connection && (item.process || item.party) && (
                                <p className="text-xs text-muted-foreground">
                                    {connection}:{" "}
                                    {item.process && !item.process.isRetired ? (
                                        <Button variant="link" className={LINK} onClick={() => onSelect(item.process!.publicId)}>
                                            {item.process.name}
                                        </Button>
                                    ) : (
                                        (item.party ?? `${item.process?.name} (retirado)`)
                                    )}
                                    {manages && item.isFromOther && " · lo anotaron en su ficha"}
                                </p>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </div>
    )
}
