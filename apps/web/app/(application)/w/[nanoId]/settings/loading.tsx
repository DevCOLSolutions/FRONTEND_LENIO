import { Skeleton } from "@workspace/ui/components/skeleton"

export default function SettingsLoading() {
    return (
        <div className="p-6 max-w-4xl space-y-6 animate-in fade-in-50 duration-300">
            {/* Header */}
            <div className="space-y-1.5 border-b pb-4">
                <Skeleton className="h-7 w-40 rounded-md" />
                <Skeleton className="h-4 w-80 rounded" />
            </div>

            {/* Settings Tabs / Sections */}
            <div className="flex gap-2 border-b pb-2">
                <Skeleton className="h-8 w-24 rounded-md" />
                <Skeleton className="h-8 w-24 rounded-md" />
                <Skeleton className="h-8 w-24 rounded-md" />
            </div>

            {/* Form Fields Skeleton */}
            <div className="space-y-6 pt-4">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-32 rounded" />
                    <Skeleton className="h-10 w-full max-w-md rounded-md" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-40 rounded" />
                    <Skeleton className="h-20 w-full max-w-md rounded-md" />
                </div>
                <Skeleton className="h-9 w-28 rounded-md" />
            </div>
        </div>
    )
}
