import { Skeleton } from "@workspace/ui/components/skeleton"

export default function WorkspaceContentLoading() {
    return (
        <div className="p-6 space-y-6 animate-in fade-in-50 duration-300">
            {/* Header Skeleton */}
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48 rounded-md" />
                    <Skeleton className="h-4 w-72 rounded" />
                </div>
                <Skeleton className="h-9 w-32 rounded-md" />
            </div>

            {/* Quick stats or cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="border rounded-xl p-4 space-y-3 bg-muted/10">
                        <div className="flex items-center justify-between">
                            <Skeleton className="h-5 w-32 rounded" />
                            <Skeleton className="size-6 rounded-full" />
                        </div>
                        <Skeleton className="h-3.5 w-48 rounded" />
                        <div className="pt-4 flex items-center justify-between">
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-8 w-24 rounded-md" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
