import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { PageHeader, type PageHeaderProps } from "@workspace/ui/components/page-header"

export interface SettingsPageTemplateProps extends Omit<PageHeaderProps, "className"> {
    children: React.ReactNode
    className?: string
}

export function SettingsPageTemplate({
    title,
    description,
    badge,
    actions,
    onBack,
    backLabel,
    children,
    className,
}: SettingsPageTemplateProps) {
    return (
        <div className="flex-1 overflow-y-auto min-h-0 bg-background">
            <div
                className={cn(
                    "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6",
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
                <div className="space-y-4">{children}</div>
            </div>
        </div>
    )
}

export interface SettingsSectionCardProps {
    title: string
    description?: string
    actions?: React.ReactNode
    footer?: React.ReactNode
    children: React.ReactNode
    className?: string
}

export function SettingsSectionCard({
    title,
    description,
    actions,
    footer,
    children,
    className,
}: SettingsSectionCardProps) {
    return (
        <section
            className={cn(
                "rounded-lg border border-border bg-card shadow-xs overflow-hidden",
                className
            )}
        >
            <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                    <h2 className="text-sm font-semibold text-foreground">{title}</h2>
                    {description && (
                        <p className="text-xs text-muted-foreground">{description}</p>
                    )}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
            </div>

            <div className="p-5 space-y-4">{children}</div>

            {footer && (
                <div className="px-5 py-3 border-t border-border bg-muted/20 flex items-center justify-end gap-2">
                    {footer}
                </div>
            )}
        </section>
    )
}

