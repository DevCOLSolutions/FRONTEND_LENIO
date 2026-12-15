import Link from "next/link"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

type NotFoundKind = "class" | "resource"

const COPY: Record<NotFoundKind, { image: string; title: string; description: string; action: string; path: string }> = {
    class: {
        image: "/iconos-lenio/noclass.png",
        title: "Oops, esta clase ya no existe",
        description: "Puede que la hayan eliminado o que no tengas acceso a ella. Vuelve a tus clases para elegir otra.",
        action: "Ver mis clases",
        path: "classes",
    },
    resource: {
        image: "/iconos-lenio/noresource.png",
        title: "Oops, el recurso al que intentas entrar no existe",
        description: "Puede que lo hayan movido o eliminado. Vuelve al repositorio para encontrarlo.",
        action: "Ir al repositorio",
        path: "repository",
    },
}

interface NotFoundStateProps {
    kind: NotFoundKind
    /** nanoId del espacio, para armar el enlace de regreso. */
    workspaceId?: string
    className?: string
}

/** Estado de "no existe" con el mismo estilo de los estados vacíos de Lenio: tarjeta punteada, mensaje cercano y una acción. */
export function NotFoundState({ kind, workspaceId, className }: NotFoundStateProps) {
    const copy = COPY[kind]
    return (
        <div className={cn("flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center", className)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio */}
            <img src={copy.image} alt="" aria-hidden="true" width={160} height={160} className="size-40 object-contain mix-blend-multiply dark:mix-blend-normal" />
            <div className="space-y-1">
                <p className="font-heading text-lg font-medium text-foreground">{copy.title}</p>
                <p className="mx-auto max-w-md text-sm text-muted-foreground">{copy.description}</p>
            </div>
            <Button asChild>
                <Link href={workspaceId ? `/w/${workspaceId}/${copy.path}` : "/"}>{copy.action}</Link>
            </Button>
        </div>
    )
}
