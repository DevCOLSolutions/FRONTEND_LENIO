import { cn } from "@workspace/ui/lib/utils"

/** Ilustración de cartuchera: crear clases. Imagen propia de Lenio: public/iconos-lenio/cartuchera.png */
export function PencilCaseIcon({ className, style }: React.SVGProps<SVGSVGElement>) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio; el tamaño lo da el texto (1em)
        <img src="/iconos-lenio/cartuchera.png" alt="" aria-hidden="true" width="1em" height="1em" className={cn("size-[1em] shrink-0 object-contain", className)} style={style} />
    )
}
