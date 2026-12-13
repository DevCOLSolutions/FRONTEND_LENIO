import { Skeleton } from "@workspace/ui/components/skeleton"

export default function AcademicSectionLoading() {
    return (
        <div className="flex-1 overflow-y-auto min-h-0">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-11 pb-6 sm:pb-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-56 rounded-md" />
                        <Skeleton className="h-4 w-80 rounded-md" />
                    </div>
                    <Skeleton className="h-8 w-32 rounded-md" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div key={idx} className="rounded-lg border border-border bg-card p-4 space-y-2 shadow-xs">
                            <Skeleton className="h-3.5 w-24 rounded" />
                            <Skeleton className="h-6 w-14 rounded" />
                            <Skeleton className="h-3 w-32 rounded" />
                        </div>
                    ))}
                </div>

                <div className="rounded-lg border border-border bg-card p-4 space-y-3 shadow-xs">
                    {Array.from({ length: 5 }).map((_, idx) => (
                        <Skeleton key={idx} className="h-10 w-full rounded-md" />
                    ))}
                </div>
            </div>
        </div>
    )
}

