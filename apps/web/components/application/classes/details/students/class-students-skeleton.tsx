import { Skeleton } from "@workspace/ui/components/skeleton"

/** La tabla mientras llegan los estudiantes: ocupa el mismo lugar que la real para que nada salte. */
export function ClassStudentsSkeleton({ withToolbar }: { withToolbar: boolean }) {
    return (
        <div className="space-y-4" role="status" aria-label="Cargando estudiantes">
            {withToolbar && (
                <div className="flex flex-wrap items-center gap-3">
                    <Skeleton className="h-10 w-64 max-w-full" />
                    <Skeleton className="h-10 w-28" />
                    <Skeleton className="ml-auto h-10 w-40" />
                </div>
            )}
            <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className="border-b border-border bg-muted/30 px-3 py-3">
                    <Skeleton className="h-3 w-24" />
                </div>
                <ul className="divide-y divide-border">
                    {Array.from({ length: 8 }, (_, i) => (
                        <li key={i} className="flex items-center gap-5 px-3 py-2">
                            <div className="flex shrink-0 items-center gap-3">
                                <Skeleton className="size-8 rounded-md" />
                                <Skeleton className="size-8 rounded-full" />
                            </div>
                            <Skeleton className="h-4 w-56 max-w-full" />
                            <Skeleton className="ml-auto h-4 w-24" />
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
