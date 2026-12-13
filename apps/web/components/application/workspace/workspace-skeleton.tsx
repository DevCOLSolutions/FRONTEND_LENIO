import { Skeleton } from "@workspace/ui/components/skeleton"

export function WorkspaceSkeleton() {
    return (
        <div className="flex h-screen w-screen overflow-hidden bg-sidebar">
            {/* Sidebar Skeleton */}
            <aside className="w-64 border-r bg-sidebar p-4 flex flex-col justify-between hidden md:flex shrink-0">
                <div className="space-y-6">
                    {/* Brand / Logo */}
                    <div className="flex items-center gap-2.5 px-2">
                        <Skeleton className="size-7 rounded-lg" />
                        <Skeleton className="h-5 w-24 rounded" />
                    </div>

                    {/* Mode buttons */}
                    <div className="flex items-center gap-2 px-2">
                        <Skeleton className="h-8 flex-1 rounded-md" />
                        <Skeleton className="h-8 flex-1 rounded-md" />
                    </div>

                    {/* Navigation Items */}
                    <div className="space-y-2 pt-2">
                        <Skeleton className="h-3 w-16 px-2 mb-2" />
                        <div className="space-y-1">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-3 px-2 py-2">
                                    <Skeleton className="size-4 rounded" />
                                    <Skeleton className="h-4 flex-1 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Access */}
                    <div className="space-y-2 pt-2">
                        <Skeleton className="h-3 w-20 px-2 mb-2" />
                        <div className="space-y-1">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-3 px-2 py-2">
                                    <Skeleton className="size-4 rounded" />
                                    <Skeleton className="h-4 flex-1 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer Sidebar */}
                <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <Skeleton className="size-4 rounded" />
                        <Skeleton className="h-4 w-28 rounded" />
                    </div>
                    <div className="flex items-center gap-3 px-2 pt-2">
                        <Skeleton className="size-8 rounded-full" />
                        <div className="space-y-1 flex-1">
                            <Skeleton className="h-3.5 w-24 rounded" />
                            <Skeleton className="h-2.5 w-32 rounded" />
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Application Area */}
            <main className="flex-1 my-2 mr-2 shadow-lg rounded-xl bg-white border overflow-hidden flex flex-col min-w-0">
                {/* Navbar Skeleton */}
                <header className="h-14 border-b px-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-8 rounded-md" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-28 rounded" />
                            <span className="text-muted-foreground/40 text-xs">/</span>
                            <Skeleton className="h-4 w-20 rounded" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="size-8 rounded-md" />
                        <Skeleton className="size-8 rounded-md" />
                        <Skeleton className="size-8 rounded-full" />
                    </div>
                </header>

                {/* Content Area Skeleton */}
                <div className="flex-1 p-6 space-y-6 overflow-hidden">
                    <div className="flex items-center justify-between">
                        <div className="space-y-2">
                            <Skeleton className="h-7 w-48 rounded-md" />
                            <Skeleton className="h-4 w-72 rounded" />
                        </div>
                        <Skeleton className="h-9 w-32 rounded-md" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="border rounded-xl p-4 space-y-3 bg-muted/20">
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
            </main>
        </div>
    )
}
