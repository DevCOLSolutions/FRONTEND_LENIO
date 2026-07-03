"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { ChevronDown, Pencil, Plus, Search, Users } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { ScheduleToday } from "@/components/application/classes/schedule-today"
import { Field } from "@workspace/ui/components/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { AIOverviewCard } from "@/components/application/classes/summary-by-ai"
import ListClasses from "@/components/application/classes/list-classes"

const años = [2026, 2025, 2024, 2023]

export default function ClasesPage() {
    const [año, setAño] = useState(2026)

    return (
        <div className="px-6 py-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-medium">Clases</h2>
                    <p className="text-sm text-muted-foreground">
                        Gestiona todas tus clases, estudiantes y contenido.
                    </p>
                </div>
                <div className="flex items-center gap-2">


                    <Button>
                        <Plus className="size-4" />
                        Nueva clase
                    </Button>
                </div>
            </div>

            {/* Listado de clases en tabla */}
            {/* <div className="w-full border mb-4 rounded-lg ">
                <div className="grid grid-cols-4">
                    <div className="col-span-1 border-r p-4">
                        <div className="flex gap-2">
                            <div className="p-4 bg-red-300 rounded-lg">
                                <Pencil className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col justify-center">
                                <p className="text-lg font-medium leading-none">8</p>
                                <span className="text-sm text-muted-foreground leading-none">clases activas en 2026</span>
                            </div>
                        </div>
                    </div>
                    <div className="col-span-1 border-r  p-4">
                        <div className="flex gap-2">
                            <div className="p-4 bg-red-300 rounded-lg">
                                <Users className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col justify-center">
                                <p className="text-lg font-medium leading-none">125</p>
                                <span className="text-sm text-muted-foreground leading-none">Estudiantes registrados 2026</span>
                            </div>
                        </div>
                    </div>
                    <div className="col-span-1 border-r p-4">
                        <div className="flex gap-2">
                            <div className="p-4 bg-red-300 rounded-lg">
                                <Pencil className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col justify-center">
                                <p className="text-lg font-medium leading-none">92%</p>
                                <span className="text-sm text-muted-foreground leading-none">Cumplimiento en entrega de tareas   </span>
                            </div>
                        </div>
                    </div>
                    <div className="col-span-1 p-4">
                        <div className="flex gap-2">
                            <div className="p-4 bg-red-300 rounded-lg">
                                <Pencil className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col justify-center">
                                <p className="text-lg font-medium leading-none">25</p>
                                <span className="text-sm text-muted-foreground leading-none">Tareas pendientes por revisar</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div> */}

            {/* Widgets de Información Rápida */}
            <div className="mb-4 grid gap-6 grid-cols-1 lg:grid-cols-3">
                <div className="col-span-2">
                    <ListClasses />
                </div>
                <AIOverviewCard />
            </div>
            {/* <ScheduleToday /> */}

        </div>
    )
}
