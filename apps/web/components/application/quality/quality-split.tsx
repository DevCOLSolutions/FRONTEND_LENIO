import { cn } from "@workspace/ui/lib/utils"

/** Árbol a la izquierda y detalle a la derecha. Si no caben (por el panel de IA o en celular), el proceso elegido va primero. */
export function QualitySplit({ tree, hasSelection, children }: { tree: React.ReactNode; hasSelection: boolean; children: React.ReactNode }) {
    return (
        <div className="@container">
            <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                {tree}
                <div className={cn("min-w-0", hasSelection && "order-first @3xl:order-none")}>{children}</div>
            </div>
        </div>
    )
}
