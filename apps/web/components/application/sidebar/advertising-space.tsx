import { Button } from '@workspace/ui/components/button'
import { ArrowUpRight } from 'lucide-react'
import React from 'react'

const AdvertisingSpace = () => {
    return (
        <div className="mt-4 rounded-lg border bg-gradient-to-br from-amber-50 to-transparent p-3 group-data-[collapsible=icon]:hidden">
            <p className="text-xs font-medium">Estás en el plan gratuito</p>
            <p className="text-xs text-muted-foreground mt-1">
                Desbloquea funcionalidades de IA y más herramientas.
            </p>
            <Button size="xs" className="mt-2 w-full">
                Mejorar plan <ArrowUpRight />
            </Button>
        </div>
    )
}

export default AdvertisingSpace