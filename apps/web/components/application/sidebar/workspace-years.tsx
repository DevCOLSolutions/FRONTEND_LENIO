"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, CalendarRange, ChevronDown } from "lucide-react"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import { ContextPanelItem } from "@workspace/ui/components/context-panel"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { schoolYearShortLabel } from "@/lib/academic/onboarding-school-year"
import { useWorkspaceNav, type NavLink } from "./workspace-nav"

/** "Años escolares" del panel: arranca abierto y lista lista los años y lleva a la página completa. */
export function WorkspaceYears({ link }: { link: NavLink }) {
    const [open, setOpen] = useState(true)
    const pathname = usePathname()
    const { nanoId } = useWorkspaceNav()
    const { years, isLoading } = useAcademicYears()
    const sorted = [...years].sort((a, b) => b.yearNumber - a.yearNumber)
    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger
                className={cn(
                    "group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground outline-none transition-colors",
                    "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    link.active && "font-medium text-foreground"
                )}
            >
                <CalendarRange className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{link.label}</span>
                <ChevronDown
                    className="ml-auto size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="mt-0.5 ml-4 flex flex-col gap-1 border-l border-border pl-2">
                    {isLoading ? (
                        <Skeleton className="h-8 w-full rounded-lg" />
                    ) : (
                        sorted.map((year) => (
                            <ContextPanelItem
                                key={year.id}
                                label={year.name}
                                leading={
                                    <span
                                        className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[5px] px-1 border-[1.5px] border-foreground text-[9px] leading-none font-bold text-foreground"
                                        aria-hidden="true"
                                    >
                                        {schoolYearShortLabel(year.yearNumber, year.calendarType) ?? String(year.yearNumber).slice(-2)}
                                    </span>
                                }
                                href={nanoId ? `/w/${nanoId}/school-years/${year.id}` : "#"}
                                active={pathname.includes(`/school-years/${year.id}`)}
                                linkComponent={Link}
                            />
                        ))
                    )}
                    <ContextPanelItem
                        label={sorted.length > 0 ? "Ver todos los años" : "Crear año escolar"}
                        href={link.href}
                        active={pathname === link.href || pathname === `${link.href}/`}
                        icon={ArrowRight}
                        linkComponent={Link}
                    />
                </div>
            </CollapsibleContent>
        </Collapsible>
    )
}
