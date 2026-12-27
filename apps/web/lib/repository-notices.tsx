import { getApiErrorMessage } from "@/lib/api/translator"
import { ApiError } from "@/lib/api"
import { Download, Link2, Send, Trash2, Undo2 } from "lucide-react"
import { FileTypeIcon } from "@/components/application/icons/file-type-icon"
import { fileKind } from "@/lib/repository/file-kind"
import { RepoIcon } from "@/lib/repositorio-icons"
import { notify } from "@/store/alert-store"

/** La carpeta donde quedó algo: su nombre y su color, para nombrarla y dibujarla en el aviso. */
export interface NoticeFolder {
    name: string
    paletteId?: string
    color?: string | null
}

/** Código y texto del error del servidor, para saber qué pasó (nombre repetido, extensión, etc.). */
export function errorText(err: unknown): string {
    const e = err as { code?: string; message?: string }
    return `${err instanceof ApiError ? (err.code ?? "") : (e?.code ?? "")} ${err instanceof ApiError ? err.status : ""} ${e?.message ?? ""}`
}

const MOVE_FAILURES: [RegExp, string][] = [
    [/HasClassPlans/i, "Este documento tiene planeaciones: mejor archívalo desde Lenio Lab."],
    [/QualityDocumentProtected/i, "Tiene documentos de Lenio Quality. Quítalos primero de sus procesos."],
    [/SystemFolderProtected/i, "Esta carpeta es de Lenio y no se puede eliminar."],
    [/Forbidden|403/i, "Solo quien lo creó, o quien administra el espacio, puede hacerlo."],
]

const folderIcon = (folder?: NoticeFolder | null) => <RepoIcon type="folder" size={24} paletteId={folder?.paletteId} color={folder?.color} />
const where = (folder?: NoticeFolder | null) => (folder ? folder.name : "tu repositorio")
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** Avisos al crear una carpeta. `asked` es el nombre que escribió la persona; `created` es el que quedó guardado. */
export const folderNotices = {
    created(created: NoticeFolder, asked: string, parent?: NoticeFolder | null) {
        const renamed = created.name !== asked
        notify.success(
            "Se creó tu carpeta",
            renamed
                ? `Ya tenías una ${asked}, así que esta quedó como ${created.name}.`
                : `${created.name} ya está ${parent ? `dentro de ${parent.name}` : "en tu repositorio"}.`,
            { icon: folderIcon(created) }
        )
    },
    updated(folder: NoticeFolder) {
        notify.success("Guardamos tu carpeta", `Los cambios de ${folder.name} ya están listos.`, { icon: folderIcon(folder) })
    },
    updateFailed(reason: "duplicate" | "protected" | "other") {
        notify.error(
            "No pudimos guardar tu carpeta",
            reason === "duplicate"
                ? "Ya tienes una carpeta con ese nombre en este lugar."
                : reason === "protected"
                  ? "Esta carpeta la crea Lenio para la clase y no se puede renombrar."
                  : "Inténtalo otra vez en un momento."
        )
    },
    failed(duplicate: boolean) {
        notify.error(
            "No pudimos crear tu carpeta",
            duplicate ? "Ya tienes una carpeta con ese nombre en este lugar." : "Inténtalo otra vez en un momento."
        )
    },
}

/** Avisos de la subida de archivos. */
export const uploadNotices = {
    progressTitle(destination: NoticeFolder | null | undefined, total: number, current: number) {
        const what = plural(total, "tu archivo", "tus archivos")
        return `Subiendo ${what}${destination ? ` a ${destination.name}` : ""}${total > 1 ? ` (${current} de ${total})` : ""}`
    },
    done(files: File[], destination?: NoticeFolder | null) {
        if (files.length === 1) {
            const file = files[0]!
            notify.success("Ya subimos tu archivo", `${file.name} está en ${where(destination)}.`, {
                icon: <FileTypeIcon kind={fileKind({ type: "document", name: file.name, mimeType: file.type, origin: "upload" })} size={24} />,
            })
            return
        }
        notify.success(`Ya subimos tus ${files.length} archivos`, `Los encuentras en ${where(destination)}.`, { icon: folderIcon(destination) })
    },
    failed(failed: File[], doneCount: number, retry: () => void) {
        const names = failed.map((f) => f.name).join(", ")
        notify.error(
            failed.length === 1 ? "No pudimos subir tu archivo" : `No pudimos subir ${failed.length} de tus archivos`,
            doneCount > 0 ? `Los demás ya están arriba. Faltan: ${names}.` : `${names}. Inténtalo otra vez.`,
            { duration: 0, action: { label: "Reintentar", onClick: retry } }
        )
    },
}

const trashIcon = <Trash2 className="size-5 text-muted-foreground" />

/** Avisos de la papelera. `name` es lo que se movió o borró; sin él se habla de «el elemento». */
export const trashNotices = {
    moved(opts: { name?: string; isFolder?: boolean }, undo: () => void) {
        const what = opts.isFolder ? "tu carpeta" : "tu archivo"
        notify.success(
            opts.name ? `Mandamos ${what} a la papelera` : "Lo mandamos a la papelera",
            opts.name ? `${opts.name} se queda 30 días por si la necesitas.` : "Se queda 30 días por si lo necesitas.",
            {
                icon: trashIcon,
                duration: 10000,
                action: { label: "Deshacer", onClick: undo },
            }
        )
    },
    moveFailed(reason = "") {
        const known = MOVE_FAILURES.find(([code]) => code.test(reason))
        notify.error("No pudimos mandarlo a la papelera", known?.[1] ?? "Inténtalo otra vez en un momento.")
    },
    restored(name?: string) {
        notify.success("Lo recuperamos", name ? `${name} volvió a donde estaba.` : "Volvió a donde estaba.", {
            icon: <Undo2 className="size-5 text-primary" />,
        })
    },
    restoreFailed() {
        notify.error("No pudimos recuperarlo", "Inténtalo otra vez en un momento.")
    },
    deleted(name?: string) {
        notify.success("Lo borramos para siempre", name ? `${name} ya no está en la papelera.` : "Ya no está en la papelera.", { icon: trashIcon })
    },
    deleteFailed() {
        notify.error("No pudimos borrarlo", "Inténtalo otra vez en un momento.")
    },
    emptied() {
        notify.success("Vaciamos tu papelera", "No quedó nada adentro.", { icon: trashIcon })
    },
    emptyFailed() {
        notify.error("No pudimos vaciar la papelera", "Inténtalo otra vez en un momento.")
    },
}

/** Avisos de compartir, copiar enlaces, descargar y crear documentos en el repositorio. */
export const fileNotices = {
    linkCopied(name?: string) {
        notify.success("Copiamos el enlace", name ? `Quien lo abra con su cuenta de Lenio podrá ver ${name}.` : "Ya lo puedes pegar donde quieras.", {
            icon: <Link2 className="size-5 text-primary" />,
        })
    },
    linkCopyFailed(reason: string) {
        notify.error("No pudimos copiar el enlace", reason)
    },
    shared(address: string, name: string, pending: boolean) {
        notify.success(
            pending ? "Enviamos la invitación" : "Ya lo compartimos",
            pending ? `${address} recibirá un correo para ver ${name}.` : `${address} ya puede ver ${name}.`,
            {
                icon: <Send className="size-5 text-primary" />,
            }
        )
    },
    visibilityChanged(name: string, visibleToAll: boolean) {
        notify.success(
            visibleToAll ? "Ya lo ven todos" : "Dejamos de mostrarlo a todos",
            visibleToAll ? `Todo tu espacio puede ver ${name}.` : `Solo lo ve quien tenga acceso a ${name}.`,
            { icon: <Send className="size-5 text-primary" /> }
        )
    },
    visibilityFailed(reason: string) {
        notify.error("No pudimos cambiar quién lo ve", reason)
    },
    shareFailed(reason: string) {
        notify.error("No pudimos compartirlo", reason)
    },
    downloadStarted(name?: string) {
        notify.success("Empezó tu descarga", name, { icon: <Download className="size-5 text-primary" /> })
    },
    downloadFailed(reason: string) {
        notify.error("No pudimos descargarlo", reason)
    },
    renamed(name: string, kind: "file" | "document") {
        notify.success(kind === "file" ? "Guardamos tu archivo" : "Guardamos tu documento", `Ahora se llama ${name}.`, {
            icon: <FileTypeIcon kind={fileKind({ type: "document", name, origin: kind === "file" ? "upload" : "lenio" })} size={24} />,
        })
    },
    documentCreated(name: string, label: string) {
        notify.success(`Ya tienes tu ${label.toLowerCase()}`, `Te llevamos a Lenio Lab para que empieces con ${name}.`, {
            icon: <FileTypeIcon kind="lenio-document" size={24} />,
        })
    },
    renameFailed(reason: "duplicate" | "extension" | "other") {
        notify.error(
            "No pudimos cambiar el nombre",
            reason === "duplicate"
                ? "Ya tienes algo con ese nombre en esta carpeta."
                : reason === "extension"
                  ? "El tipo del archivo no se puede cambiar: deja la misma terminación."
                  : "Inténtalo otra vez en un momento."
        )
    },
    documentCreateFailed(err?: unknown) {
        const reason = errorText(err)
        // El servidor ya explica el tope del plan con el número exacto; se muestra tal cual.
        const description = /GalleryNotAllowed/i.test(reason)
            ? "La Galería es solo para imágenes: elige otra carpeta."
            : /LimitReached/i.test(reason)
              ? getApiErrorMessage(err)
              : "Inténtalo otra vez en un momento."
        notify.error("No pudimos crear tu documento", description)
    },
    documentDownloadFailed() {
        notify.error("No pudimos descargar tu documento", "Inténtalo otra vez en un momento.")
    },
}
