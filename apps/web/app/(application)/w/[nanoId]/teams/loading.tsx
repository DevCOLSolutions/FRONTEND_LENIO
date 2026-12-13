import { Skeleton } from "@workspace/ui/components/skeleton"

export default function TeamsLoading() {
    return (
        <div className="h-full flex flex-col overflow-y-auto bg-background p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-52 rounded-md" />
                    <Skeleton className="h-4 w-80 rounded-md" />
                </div>
                <Skeleton className="h-8 w-32 rounded-md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="p-4 rounded-lg border border-border bg-card shadow-xs flex items-center gap-3"
                    >
                        <Skeleton className="size-9 rounded-lg shrink-0" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-5 w-10 rounded" />
                            <Skeleton className="h-3 w-28 rounded" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
                <Skeleton className="h-8 w-44 rounded-lg" />
                <Skeleton className="h-8 w-64 rounded-md" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="rounded-lg border border-border bg-card p-4 space-y-3 shadow-xs"
                    >
                        <div className="flex items-center gap-2.5">
                            <Skeleton className="size-8 rounded-lg shrink-0" />
                            <div className="space-y-1.5 flex-1">
                                <Skeleton className="h-4 w-36 rounded" />
                                <Skeleton className="h-3 w-20 rounded" />
                            </div>
                        </div>
                        <Skeleton className="h-3.5 w-full rounded" />
                        <Skeleton className="h-3.5 w-4/5 rounded" />
                        <div className="pt-2 border-t border-border flex items-center justify-between">
                            <Skeleton className="h-4 w-24 rounded" />
                            <Skeleton className="h-7 w-20 rounded-md" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

