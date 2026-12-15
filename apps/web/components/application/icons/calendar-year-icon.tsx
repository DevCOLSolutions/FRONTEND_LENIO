import { cn } from "@workspace/ui/lib/utils"

/** Ilustración de calendario: años escolares. Imagen propia de Lenio: public/iconos-lenio/calendario.png */
export function CalendarYearIcon({ className, style }: React.SVGProps<SVGSVGElement>) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio; el tamaño lo da el texto (1em)
        <img src="/iconos-lenio/calendario.png" alt="" aria-hidden="true" width="1em" height="1em" className={cn("size-[1em] shrink-0 object-contain", className)} style={style} />
    )
}
