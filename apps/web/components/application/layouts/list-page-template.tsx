import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { PageHeader, type PageHeaderProps } from "@workspace/ui/components/page-header"

export interface ListPageTemplateProps extends Omit<PageHeaderProps, "className"> {
    stats?: React.ReactNode
    toolbar?: React.ReactNode
    banner?: React.ReactNode
    children: React.ReactNode
    maxWidth?: "6xl" | "7xl" | "full"
    className?: string
}

const maxWidthClasses = {
    "6xl": "max-w-6xl",
    "7xl": "max-w-7xl",
    full: "max-w-none",
}

export function ListPageTemplate({
    title,
    description,
    badge,
    actions,
    onBack,
    backLabel,
    stats,
    toolbar,
    banner,
    children,
    maxWidth = "6xl",
    className,
}: ListPageTemplateProps) {
    return (
        <div className="flex-1 overflow-y-auto min-h-0 bg-background">
            <div
                className={cn(
                    "mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6",
                    maxWidthClasses[maxWidth],
                    className
                )}
            >
                <PageHeader
                    title={title}
                    description={description}
                    badge={badge}
                    actions={actions}
                    onBack={onBack}
                    backLabel={backLabel}
                />
                {banner}
                {stats}
                {toolbar}
                {children}
            </div>
        </div>
    )
}

