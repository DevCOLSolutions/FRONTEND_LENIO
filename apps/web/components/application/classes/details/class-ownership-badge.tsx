import { Badge } from "@workspace/ui/components/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { Building2, User } from "lucide-react"

interface ClassOwnershipBadgeProps {
    organizationName?: string | null
}

export function ClassOwnershipBadge({ organizationName }: ClassOwnershipBadgeProps) {
    const isInstitutional = Boolean(organizationName)

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Badge
                    variant={isInstitutional ? "default" : "secondary"}
                    className="gap-1 font-normal cursor-default"
                >
                    {isInstitutional ? (
                        <Building2 className="h-3 w-3" />
                    ) : (
                        <User className="h-3 w-3" />
                    )}
                    {isInstitutional ? organizationName : "Personal"}
                </Badge>
            </TooltipTrigger>
            <TooltipContent className="min-w-sm w-fit" side="left">
                {isInstitutional ? (
                    <>
                        <p>Esta clase pertenece a <strong>{organizationName}</strong></p>
                    </>
                ) : (
                    <>
                        <p>Esta clase pertenece a <strong>un espacio de trabajo personal</strong>, no hace parte de ninguna institución educativa.</p>
                    </>
                )}
            </TooltipContent>
        </Tooltip >

    )
}