import Image from "next/image"

/** Panel con el degradado de Lenio que acompaña al formulario de acceso. */
export function AuthHero({ title }: { title: string }) {
  return (
    <div className="relative flex min-h-44 flex-col justify-end overflow-hidden rounded-lg bg-brand-yellow/20 p-6 md:min-h-[38rem] md:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 z-10 bg-white/40 dark:bg-black/30" />
        <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-brand-yellow/60 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-brand-orange/50 blur-3xl" />
        <div className="absolute -bottom-32 -left-10 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
      </div>
      <div className="relative z-20 hidden space-y-2 md:block">
        <div className="flex items-center gap-2.5">
          <Image src="/LogoLenioSVG.svg" alt="" width={36} height={36} />
          <span className="font-heading text-2xl font-semibold text-foreground">Lenio</span>
        </div>
        <p className="text-3xl font-semibold leading-snug text-foreground">{title}</p>
      </div>
    </div>
  )
}
