import { Skeleton } from "@workspace/ui/components/skeleton"

export default function InboxLoading() {
    return (
        <div className="h-full w-full flex border-t animate-in fade-in-50 duration-300">
            {/* Conversation list skeleton */}
            <div className="w-80 border-r p-4 space-y-4 shrink-0">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-24 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                </div>
                <Skeleton className="h-9 w-full rounded-md" />
                <div className="space-y-3 pt-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg">
                            <Skeleton className="size-10 rounded-full shrink-0" />
                            <div className="space-y-1.5 flex-1">
                                <div className="flex items-center justify-between">
                                    <Skeleton className="h-3.5 w-24 rounded" />
                                    <Skeleton className="h-3 w-10 rounded" />
                                </div>
                                <Skeleton className="h-3 w-36 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Conversation detail placeholder */}
            <div className="flex-1 p-6 flex flex-col justify-between hidden md:flex">
                <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-full" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-32 rounded" />
                            <Skeleton className="h-3 w-20 rounded" />
                        </div>
                    </div>
                </div>
                <div className="space-y-4 py-8 max-w-xl">
                    <Skeleton className="h-12 w-3/4 rounded-2xl" />
                    <Skeleton className="h-16 w-2/3 rounded-2xl ml-auto" />
                    <Skeleton className="h-10 w-1/2 rounded-2xl" />
                </div>
                <Skeleton className="h-12 w-full rounded-xl" />
            </div>
        </div>
    )
}
