import { Eraser, FilePlus2, Trash2 } from "lucide-react"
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
    startFailed(err: unknown) {
        notify.error("No pudimos comenzar tu planeación", getApiErrorMessage(err, RETRY))
    },
    cleared(period: string) {
        notify.success("Vaciamos la hoja", `${period} quedó en blanco.`, { icon: <Eraser className="size-5 text-muted-foreground" /> })
    },
    deleted(period: string) {
        notify.success("Eliminamos la planeación", `La de ${period}.`, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
    },
    deleteFailed(err: unknown) {
        notify.error("No pudimos eliminar la planeación", getApiErrorMessage(err, RETRY))
    },
    saveFailed(err: unknown) {
        notify.error("No pudimos guardar tu planeación", getApiErrorMessage(err, RETRY))
    },
}
