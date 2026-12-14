import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { CalloutNode } from "@/types/builderTemplate/template-node"
import type { CalloutVariante } from "@/types/builderTemplate/node/template-node-props"
import { resolveVariables, useFill } from "../fill-context"

interface CalloutRendererProps {
    node: CalloutNode
}

/** Colores de cada variante, solo con los tokens de Lenio. */
const VARIANT_CLASS: Record<CalloutVariante, string> = {
    nota: "border-primary bg-primary/10",
    importante: "border-warning bg-warning-subtle",
    recuerda: "border-info bg-info-subtle",
}

export const CALLOUT_VARIANT_LABEL: Record<CalloutVariante, string> = {
    nota: "Nota",
    importante: "Importante",
    recuerda: "Recuerda",
}

export default function CalloutRenderer({ node }: CalloutRendererProps) {
    const { variante, titulo, texto } = node.props
    const fill = useFill()
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const resolve = (value: string) => (fill ? resolveVariables(value, fill.variables) : value)

    return (
        <div className={`flex h-full flex-col gap-1 rounded-md border-l-4 px-3 py-2 ${VARIANT_CLASS[variante]}`} style={{ fontSize: fontSizeCss(fontSize) }}>
            <p className="font-semibold text-foreground">{resolve(titulo || CALLOUT_VARIANT_LABEL[variante])}</p>
            {texto ? (
                <p className="whitespace-pre-wrap leading-snug text-foreground/80">{resolve(texto)}</p>
            ) : (
                <p className="italic text-muted-foreground/50">Escribe el mensaje desde el inspector</p>
            )}
        </div>
    )
}
