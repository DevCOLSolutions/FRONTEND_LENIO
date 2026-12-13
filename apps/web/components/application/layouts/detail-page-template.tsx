import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { PageHeader, type PageHeaderProps } from "@workspace/ui/components/page-header"

export interface DetailPageTemplateProps extends Omit<PageHeaderProps, "className"> {
    summary?: React.ReactNode
    children: React.ReactNode
    className?: string
}

export function DetailPageTemplate({
    title,
    description,
    badge,
    actions,
    onBack,
    backLabel,
    summary,
    children,
    className,
}: DetailPageTemplateProps) {
    return (
        <div className="flex-1 overflow-y-auto min-h-0 bg-background">
            <div
                className={cn(
                    "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6",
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
                {summary}
                {children}
            </div>
        </div>
    )
}

