import { Archive, ArchiveRestore, Trash2 } from "lucide-react"
import { notify } from "@/store/alert-store"

/** Avisos de la clase (archivar, restaurar, eliminar). Cada uno lleva el ícono de lo que se hizo. */
export const classNotices = {
    archived(name: string) {
        notify.success("Archivamos tu clase", `${name} ya no sale en tu lista, pero sigue guardada.`, {
            icon: <Archive className="size-5 text-primary" />,
        })
    },
    archiveFailed(reason: string) {
        notify.error("No pudimos archivar tu clase", reason)
    },
    restored(name: string) {
        notify.success("Recuperamos tu clase", `${name} volvió a tu lista.`, { icon: <ArchiveRestore className="size-5 text-primary" /> })
    },
    restoreFailed(reason: string) {
        notify.error("No pudimos recuperar tu clase", reason)
    },
    deleted(name: string) {
        notify.success("Mandamos tu clase a la papelera", `${name} se queda unos días por si la necesitas.`, {
            icon: <Trash2 className="size-5 text-muted-foreground" />,
        })
    },
    deleteFailed(reason: string) {
        notify.error("No pudimos eliminar tu clase", reason)
    },
}
