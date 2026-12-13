import { Skeleton } from "@workspace/ui/components/skeleton"

export default function ClassesLoading() {
    return (
        <div className="px-6 py-4 space-y-6 animate-in fade-in-50 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                    <Skeleton className="h-7 w-32 rounded-md" />
                    <Skeleton className="h-4 w-72 rounded" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-32 rounded-md" />
                </div>
            </div>

            {/* Filter toolbar skeleton */}
            <div className="flex items-center justify-between gap-4 border rounded-xl p-3 bg-muted/5">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <Skeleton className="h-9 w-full rounded-md" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-28 rounded-md" />
                    <Skeleton className="h-9 w-28 rounded-md" />
                </div>
            </div>

            {/* Classes List / Cards Skeleton */}
            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex items-center justify-between p-4 border rounded-xl bg-card gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <Skeleton className="size-10 rounded-lg" />
                            <div className="space-y-1.5">
                                <Skeleton className="h-4 w-44 rounded" />
                                <Skeleton className="h-3 w-28 rounded" />
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-6 w-16 rounded-full" />
                            <Skeleton className="h-8 w-24 rounded-md" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
