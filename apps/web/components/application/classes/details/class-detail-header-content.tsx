import { lenioPalette } from '@/lib/palette'
import { Clase } from '@/types/classes'
import { Button } from '@workspace/ui/components/button'
import { Plus, SquarePen } from 'lucide-react'
import React from 'react'

const ClassDetailHeaderContent = ({ clase }: { clase: Clase }) => {
    const color = lenioPalette.find(c => c.id === clase.paletteId)
    return (
        <div className="px-3">
            <div className="flex items-center  justify-between">
                <div className="">
                    <h2 className="text-2xl font-medium">{clase?.nombre}</h2>
                    <p className="text-sm text-muted-foreground">Grado {clase?.grado} •  {clase?.area} </p>
                </div>
                <div className="flex gap-2">
                    <Button

                        variant="outline"><SquarePen /> Editar clase</Button>
                    <Button style={{ backgroundColor: `${color?.hex}`, color: `${color?.text}` }}><Plus />Crear anuncio</Button>
                </div>
            </div>
        </div>
    )
}

export default ClassDetailHeaderContent