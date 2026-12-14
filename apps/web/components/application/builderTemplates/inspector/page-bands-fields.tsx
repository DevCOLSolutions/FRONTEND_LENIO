"use client"

import { Input } from "@workspace/ui/components/input"
import { PanelBottom, PanelTop, type LucideIcon } from "lucide-react"
import InspectorLabel from "./inspector-label"
import { Switch } from "@workspace/ui/components/switch"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import type { PageBand } from "@/types/builderTemplate/template-page"

const EMPTY_BAND: PageBand = { enabled: false, left: "", center: "", right: "" }
const DEFAULT_HEADER: PageBand = { enabled: true, left: "Código: ", center: "{{institucion}}", right: "Versión: " }
const DEFAULT_FOOTER: PageBand = { enabled: true, left: "{{fecha}}", center: "", right: "Página {{pagina}} de {{paginas}}" }

interface BandFieldsProps {
    icon: LucideIcon
    title: string
    band: PageBand | undefined
    fallback: PageBand
    onChange: (band: PageBand) => void
}

function BandFields({ icon, title, band, fallback, onChange }: BandFieldsProps) {
    const current = band ?? EMPTY_BAND
    const set = (patch: Partial<PageBand>) => onChange({ ...current, ...patch })

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <InspectorLabel icon={icon}>{title}</InspectorLabel>
                <Switch
                    checked={current.enabled}
                    onCheckedChange={(enabled) => onChange(enabled && !band ? fallback : { ...current, enabled })}
                />
            </div>
            {current.enabled && (
                <div className="flex flex-col gap-1.5">
                    <Input value={current.left} onChange={(e) => set({ left: e.target.value })} placeholder="Izquierda" />
                    <Input value={current.center} onChange={(e) => set({ center: e.target.value })} placeholder="Centro" />
                    <Input value={current.right} onChange={(e) => set({ right: e.target.value })} placeholder="Derecha" />
                </div>
            )}
        </div>
    )
}

/** Encabezado y pie que se repiten en todas las hojas; sirven para código, versión, fecha y numeración. */
export default function PageBandsFields() {
    const page = useTemplateBuilderStore((s) => s.canvas.page)
    const actualizarPage = useTemplateBuilderStore((s) => s.actualizarPage)

    return (
        <div className="flex flex-col gap-4">
            <BandFields icon={PanelTop} title="Encabezado en cada hoja" band={page.header} fallback={DEFAULT_HEADER} onChange={(header) => actualizarPage({ header })} />
            <BandFields icon={PanelBottom} title="Pie en cada hoja" band={page.footer} fallback={DEFAULT_FOOTER} onChange={(footer) => actualizarPage({ footer })} />
            <p className="text-xs text-muted-foreground">
                Usa {"{{pagina}}"} y {"{{paginas}}"} para numerar, y las variables del formato, como {"{{institucion}}"} o {"{{fecha}}"}.
            </p>
        </div>
    )
}
