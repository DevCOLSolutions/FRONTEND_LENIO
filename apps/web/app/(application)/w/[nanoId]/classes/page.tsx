"use client"

import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import ListClasses from "@/components/application/classes/list-classes"
import { NewClassTrigger } from "@/components/application/classes/new-class-trigger"
import { ListPageTemplate } from "@/components/application/layouts"

export default function ClasesPage() {
    return (
        <ListPageTemplate
            title="Clases"
            className="space-y-8"
            description="Aquí tienes todas tus clases. Entra a cualquiera para ver sus estudiantes y actividades."
            actions={
                <NewClassTrigger>
                    <Button className="h-10 gap-2 px-4 text-sm">
                        <Plus className="size-4" />
                        Nueva clase
                    </Button>
                </NewClassTrigger>
            }
        >
            <ListClasses />
        </ListPageTemplate>
    )
}
