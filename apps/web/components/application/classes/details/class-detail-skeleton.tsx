"use client"

import React from "react"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function ClassDetailSkeleton() {
    return (
        <div className="flex h-full w-full flex-col overflow-hidden animate-in fade-in duration-200">
            <div className="shrink-0 space-y-4 border-b border-border bg-card px-4 pt-4 sm:px-6">
                <Skeleton className="h-10 w-40 rounded-lg" />
                <div className="flex items-center gap-5">
                    <Skeleton className="size-16 shrink-0 rounded-lg" />
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-64 rounded-md" />
                        <Skeleton className="h-4 w-80 rounded-md" />
                    </div>
                </div>
                <div className="flex gap-1 pb-0">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-11 w-28 rounded-t-lg rounded-b-none" />
                    ))}
                </div>
            </div>
            <div className="flex-1 space-y-4 p-4 sm:p-6">
                <Skeleton className="h-32 w-full rounded-lg" />
                <div className="grid gap-4 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-lg" />
                    ))}
                </div>
            </div>
        </div>
    )
}
