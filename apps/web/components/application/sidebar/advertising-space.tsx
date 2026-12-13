import { Button } from '@workspace/ui/components/button'
import { ArrowUpRight } from 'lucide-react'
import React from 'react'

const AdvertisingSpace = () => {
    return (
        <div className="mt-4 rounded-lg border bg-gradient-to-br from-amber-50 to-transparent p-3 group-data-[collapsible=icon]:hidden">
            <p className="text-xs font-medium">Estás usando Lenio Lite</p>
            <p className="text-xs text-muted-foreground mt-1">
                Desbloquea el máximo potencial de Lenio y accede a herramientas exclusivas.
            </p>
            <Button size="xs" className="mt-2 w-full bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white">
                Mejorar plan <ArrowUpRight />
            </Button>
        </div>
    )
}

export default AdvertisingSpace