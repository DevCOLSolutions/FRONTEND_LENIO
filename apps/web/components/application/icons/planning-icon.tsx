import { cn } from "@workspace/ui/lib/utils"

/** Ilustración del planeador: planeaciones. Imagen propia de Lenio: public/iconos-lenio/planeador.png */
export function PlanningIcon({ className, style }: React.SVGProps<SVGSVGElement>) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio; el tamaño lo da el texto (1em)
        <img src="/iconos-lenio/planeador.png" alt="" aria-hidden="true" width="1em" height="1em" className={cn("size-[1em] shrink-0 object-contain", className)} style={style} />
    )
}
