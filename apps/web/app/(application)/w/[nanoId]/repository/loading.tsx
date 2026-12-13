import { Skeleton } from "@workspace/ui/components/skeleton"

export default function RepositoryLoading() {
    return (
        <div className="p-6 space-y-6 animate-in fade-in-50 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                    <Skeleton className="h-7 w-36 rounded-md" />
                    <Skeleton className="h-4 w-64 rounded" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-32 rounded-md" />
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <Skeleton className="h-9 w-full rounded-md" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-24 rounded-md" />
                    <Skeleton className="h-9 w-24 rounded-md" />
                </div>
            </div>

            {/* Table Rows Skeleton */}
            <div className="border rounded-xl overflow-hidden bg-card">
                <div className="h-11 border-b px-4 flex items-center justify-between bg-muted/30">
                    <Skeleton className="h-4 w-28 rounded" />
                    <Skeleton className="h-4 w-20 rounded" />
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-4 w-16 rounded" />
                </div>
                <div className="divide-y">
                    {Array.from({ length: 7 }).map((_, i) => (
                        <div key={i} className="h-14 px-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Skeleton className="size-8 rounded-lg" />
                                <Skeleton className="h-4 w-48 rounded" />
                            </div>
                            <Skeleton className="h-4 w-16 rounded" />
                            <Skeleton className="h-4 w-24 rounded" />
                            <Skeleton className="size-8 rounded-md" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
