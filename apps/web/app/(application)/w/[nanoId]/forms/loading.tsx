import { Skeleton } from "@workspace/ui/components/skeleton"

export default function FormsLoading() {
    return (
        <div className="p-6 space-y-6 animate-in fade-in-50 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                    <Skeleton className="h-7 w-32 rounded-md" />
                    <Skeleton className="h-4 w-60 rounded" />
                </div>
                <Skeleton className="h-9 w-36 rounded-md" />
            </div>

            {/* Grid of Templates/Forms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="border rounded-xl p-4 space-y-3 bg-card">
                        <Skeleton className="h-32 w-full rounded-lg" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-3/4 rounded" />
                            <Skeleton className="h-3 w-1/2 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
