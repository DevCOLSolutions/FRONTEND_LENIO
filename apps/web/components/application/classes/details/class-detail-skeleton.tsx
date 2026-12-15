"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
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
            <div className="flex flex-1 items-center justify-center p-4 pt-20 sm:p-6 sm:pt-20">
                <LenioLoader inline label="Abriendo la clase…" minHeight="0px" />
            </div>
        </div>
    )
}
