import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { FillContext, type FillContextValue } from "./fill-context"
import TemplatePaper from "./template-paper"

interface FillSheetProps {
    root: TemplateNode
    canvas: TemplateCanvas
    fill: FillContextValue
}

/** Un formato en su papel, listo para llenar o solo para leer. Es lo único que sale al imprimir. */
export function FillSheet({ root, canvas, fill }: FillSheetProps) {
    return (
        <div data-print-area className="overflow-x-auto rounded-lg bg-muted/40 p-4 sm:p-8 print:overflow-visible print:bg-white print:p-0">
            <FillContext.Provider value={fill}>
                {/* w-max + mx-auto: se centra cuando cabe y, si no, se puede desplazar sin recortar el borde izquierdo. */}
                <div className="mx-auto flex w-max flex-col gap-8 print:gap-0">
                    <TemplatePaper root={root} canvas={canvas} />
                </div>
            </FillContext.Provider>
        </div>
    )
}
