import { cn } from "@workspace/ui/lib/utils"

/**
 * Difuminado de los colores de Lenio (turquesa, naranja y amarillo) para la parte
 * superior de superficies como modales. Es decorativo: no recibe eventos y queda
 * detrás del contenido. Con `tone="neutral"` el difuminado es solo gris. El contenedor padre debe ser un contexto de apilamiento
 * (por ejemplo `fixed`/`relative` con `z-index`).
 */
function BrandGlow({ className, tone = "brand" }: { className?: string; tone?: "brand" | "neutral" }) {
  return (
    <div
      aria-hidden="true"
      data-slot="brand-glow"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 overflow-hidden rounded-t-[inherit]",
        className
      )}
    >
      {tone === "neutral" ? (
        <>
          <div className="absolute -top-24 -left-10 h-48 w-72 rounded-full bg-muted-foreground/10 blur-3xl" />
          <div className="absolute -top-28 left-1/3 h-44 w-72 rounded-full bg-muted-foreground/[0.07] blur-3xl" />
          <div className="absolute -top-24 -right-10 h-48 w-72 rounded-full bg-muted-foreground/10 blur-3xl" />
        </>
      ) : (
        <>
          <div className="absolute -top-24 -left-10 h-48 w-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute -top-28 left-1/3 h-44 w-72 rounded-full bg-brand-yellow/15 blur-3xl" />
          <div className="absolute -top-24 -right-10 h-48 w-72 rounded-full bg-brand-orange/15 blur-3xl" />
        </>
      )}
    </div>
  )
}

export { BrandGlow }
