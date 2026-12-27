"use client"

import { useState } from "react"
import { ChevronRight, Lock } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type { QualityTreeNode } from "@/lib/quality"

interface TreeProps {
    nodes: QualityTreeNode[]
    selectedId?: string
    onSelect: (publicId: string) => void
    /** Marca con un candado los procesos que solo ve la administración. */
    showVisibility?: boolean
}

export function QualityProcessTree(props: TreeProps) {
    return (
        <nav aria-label="Procesos" className="rounded-lg border border-border bg-card p-2">
            <TreeLevel {...props} />
        </nav>
    )
}

function TreeLevel({ nodes, ...rest }: TreeProps) {
    return (
        <ul className="space-y-0.5">
            {nodes.map((node) => (
                <TreeItem key={node.publicId} node={node} {...rest} />
            ))}
        </ul>
    )
}

function TreeItem({ node, selectedId, onSelect, showVisibility }: Omit<TreeProps, "nodes"> & { node: QualityTreeNode }) {
    const [open, setOpen] = useState(true)
    const isSelected = node.publicId === selectedId
    const hasChildren = node.children.length > 0

    return (
        <li>
            <div className={cn("flex items-center rounded-lg", isSelected ? "bg-accent" : "hover:bg-muted")}>
                {hasChildren ? (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-expanded={open}
                        aria-label={open ? `Cerrar ${node.name}` : `Abrir ${node.name}`}
                        onClick={() => setOpen((v) => !v)}
                    >
                        <ChevronRight className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-90")} />
                    </Button>
                ) : (
                    <span className="size-8 shrink-0" />
                )}
                <Button
                    variant="ghost"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => onSelect(node.publicId)}
                    className={cn(
                        "min-w-0 flex-1 justify-start gap-2 px-1 hover:bg-transparent",
                        node.kind === "Group" ? "font-medium" : "font-normal",
                        node.isRetired && "text-muted-foreground"
                    )}
                >
                    {node.code && <span className="shrink-0 text-xs text-muted-foreground">{node.code}</span>}
                    <span className="truncate">{node.name}</span>
                    {showVisibility && node.kind === "Process" && !node.isRetired && !node.isVisibleToMembers && (
                        <Lock className="ml-auto size-3 shrink-0 text-muted-foreground" aria-label="Solo lo ve la administración" />
                    )}
                    {node.isRetired && <Badge variant="secondary">Retirado</Badge>}
                </Button>
            </div>
            {hasChildren && open && (
                <div className="ml-4 border-l border-border pl-1">
                    <TreeLevel nodes={node.children} selectedId={selectedId} onSelect={onSelect} showVisibility={showVisibility} />
                </div>
            )}
        </li>
    )
}
