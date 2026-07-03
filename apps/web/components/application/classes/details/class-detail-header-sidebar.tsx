import { Clase } from '@/types/classes'
import { Button } from '@workspace/ui/components/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import { ArrowLeft, Cog, Plus, SearchIcon, Settings } from 'lucide-react'
import React from 'react'
import { useRouter } from 'next/navigation'
import { WorkspaceIcon } from '../../workspace/workspace-icons'
import { lenioPalette } from '@/lib/palette'

type ClassDetailHeaderProps = {
    clase: Clase
}

const ClassDetailHeader = ({ clase }: ClassDetailHeaderProps) => {
    const router = useRouter()
    const color = lenioPalette.find(c => c.id === clase.paletteId)

    return (
        <div className="">
            <Button variant="ghost" onClick={() => router.back()}><ArrowLeft /> Regresa a clases </Button>
            <div className="mt-6">
                <div
                    className="size-16 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105"
                    style={{ backgroundColor: `${color?.hex}` }}
                >
                    <div className="bg-white/80 dark:bg-zinc-950/90 rounded-lg w-12 h-12 flex items-center justify-center text-xl">
                        <WorkspaceIcon iconId={clase.iconId} size={32} />
                    </div>
                </div>
            </div>
            <div className="my-2 mb-6">
                <h2 className="text-md font-medium">{clase?.nombre}</h2>
                <p className="text-xs text-muted-foreground">{clase?.area}</p>
            </div>

        </div>
    )
}

export default ClassDetailHeader