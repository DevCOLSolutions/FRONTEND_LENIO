import { Skeleton } from "@workspace/ui/components/skeleton"

export default function AgendaLoading() {
    return (
        <div className="h-full w-full p-6 flex flex-col gap-4 animate-in fade-in-50 duration-300">
            {/* Calendar Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-36 rounded-md" />
                    <div className="flex items-center gap-1">
                        <Skeleton className="size-8 rounded-md" />
                        <Skeleton className="size-8 rounded-md" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-28 rounded-md" />
                    <Skeleton className="h-9 w-32 rounded-md" />
                </div>
            </div>

            {/* Calendar Grid Skeleton */}
            <div className="flex-1 border rounded-xl overflow-hidden grid grid-cols-7 grid-rows-5 gap-px bg-muted/20">
                {Array.from({ length: 35 }).map((_, i) => (
                    <div key={i} className="bg-background p-2 flex flex-col justify-between">
                        <Skeleton className="h-4 w-6 rounded self-end" />
                        {i % 4 === 0 && <Skeleton className="h-5 w-full rounded-md mt-2" />}
                    </div>
                ))}
            </div>
        </div>
    )
}
