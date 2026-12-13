"use client"

import { Clase } from "@/types/classes"
import { ClassSettingsPage } from "./class-settings-content"

export default function ClassSettingsContainer({ clase }: { clase: Clase }) {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="px-3">
                <div className="flex items-center  justify-between">
                    <div className="">
                        <h2 className="text-2xl font-medium">Ajustes de la clase</h2>
                        <p className="text-sm text-muted-foreground">Gestiona los ajustes de la clase</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 ">
                <ClassSettingsPage clase={clase} />
            </div>
        </div>
    )
}