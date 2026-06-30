import { Button } from '@workspace/ui/components/button'
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'
import { ArrowLeft, Plus, Search, Sparkles } from 'lucide-react'
import React from 'react'

const PrincipalActions = ({ mode, setMode }: { mode: "nav" | "ai", setMode: (mode: "nav" | "ai") => void }) => {
    return (
        <SidebarGroup>
            <SidebarMenu>
                <SidebarMenuItem>
                    <div className="flex gap-2">
                        <SidebarMenuButton
                            onClick={() => { }}
                            className="bg-white cursor-pointer font-medium flex-1 border justify-center"
                        >
                            <Plus />
                            <span className="group-data-[collapsible=icon]:hidden">Crear

                            </span>
                        </SidebarMenuButton>
                        <Button
                            size="icon"
                            onClick={() => { }}
                            variant="outline"
                            className="bg-white cursor-pointer font-medium border group-data-[collapsible=icon]:hidden shrink-0"
                        >
                            <Search />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setMode(mode === "nav" ? "ai" : "nav")}
                            className={cn(
                                "shrink-0 group-data-[collapsible=icon]:hidden",
                                mode === "ai" && "bg-accent",
                                mode === "nav" && "bg-gradient-to-l from-amber-500/20 to-transparent"
                            )}
                        >
                            {mode === "ai" ? (
                                <ArrowLeft className="size-4" />
                            ) : (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Sparkles className="size-4 text-amber-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Asistente de IA</p>
                                    </TooltipContent>
                                </Tooltip>
                            )}
                        </Button>
                    </div>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroup>
    )
}

export default PrincipalActions