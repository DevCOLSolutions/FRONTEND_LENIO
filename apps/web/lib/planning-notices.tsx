import { FilePlus2, Trash2 } from "lucide-react"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"

const RETRY = "Inténtalo otra vez en un momento."

/** Avisos de la pantalla de Planeación. */
export const planningNotices = {
    formatChosen(name: string) {
        notify.success("Ya tienes formato", `Vas a planear con ${name}.`, { icon: <FilePlus2 className="size-5 text-primary" /> })
    },
    formatFailed(err: unknown) {
        notify.error("No pudimos usar ese formato", getApiErrorMessage(err, RETRY))
    },
    createFailed(err: unknown) {
        notify.error("No pudimos crear tu planeación", getApiErrorMessage(err, RETRY))
    },
    deleted() {
        notify.success("Eliminamos la planeación", undefined, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
    },
    deleteFailed(err: unknown) {
        notify.error("No pudimos eliminar la planeación", getApiErrorMessage(err, RETRY))
    },
}
