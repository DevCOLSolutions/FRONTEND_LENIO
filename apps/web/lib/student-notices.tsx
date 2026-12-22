import { Camera, ClipboardPaste, Copy, ArrowRightLeft, UserMinus, UserCheck, Download, Hash, ImageOff, PencilLine, UserPlus } from "lucide-react"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"

const RETRY = "Inténtalo otra vez en un momento."
const primary = (Icon: typeof Camera) => ({ icon: <Icon className="size-5 text-primary" /> })
const muted = (Icon: typeof Camera) => ({ icon: <Icon className="size-5 text-muted-foreground" /> })
const why = (err: unknown) => getApiErrorMessage(err, RETRY)
const students = (n: number) => (n === 1 ? "1 estudiante" : `${n} estudiantes`)

/** Avisos de la pantalla de Estudiantes. Cada uno lleva el ícono de lo que se hizo. */
export const studentNotices = {
    pasted() {
        notify.success("Pegamos tu lista", "Revisa que apellidos y nombres hayan quedado bien.", primary(ClipboardPaste))
    },
    pasteManually() {
        notify.info("Pégala tú", "Haz clic en el recuadro y presiona Ctrl + V.", primary(ClipboardPaste))
    },
    enrolled(count: number, className: string) {
        notify.success("Ya registramos a tus estudiantes", `${students(count)} en ${className}.`, primary(UserPlus))
    },
    enrollFailed(description: string) {
        notify.error("No pudimos registrar a tus estudiantes", description)
    },
    created(name: string, className?: string) {
        notify.success("Ya registramos a tu estudiante", `${name}${className ? ` quedó en ${className}` : ""}.`, primary(UserPlus))
    },
    createFailed(description: string) {
        notify.error("No pudimos registrar a tu estudiante", description)
    },
    missingFields() {
        notify.error("Faltan algunos datos", "Completa los campos obligatorios del estudiante.")
    },
    updated() {
        notify.success("Guardamos los cambios", "Los datos del estudiante ya están al día.", primary(PencilLine))
    },
    updateFailed(description: string) {
        notify.error("No pudimos guardar los cambios", description)
    },
    removed() {
        notify.success("Lo sacamos de la clase", "El estudiante ya no sale en esta clase.", muted(UserMinus))
    },
    removedMany(count: number) {
        notify.success("Los sacamos de la clase", `${students(count)} ya no salen en esta clase.`, muted(UserMinus))
    },
    removeFailed(err: unknown) {
        notify.error("No pudimos sacarlo de la clase", why(err))
    },
    removeManyFailed(err: unknown) {
        notify.error("No pudimos sacarlos de la clase", why(err))
    },
    photoUpdated() {
        notify.success("Guardamos la foto", "Ya se ve en el perfil del estudiante.", primary(Camera))
    },
    photoUploadFailed(err: unknown) {
        notify.error("No pudimos subir la foto", why(err))
    },
    photoRemoved() {
        notify.success("Quitamos la foto", "El perfil quedó sin imagen.", muted(ImageOff))
    },
    photoRemoveFailed(err: unknown) {
        notify.error("No pudimos quitar la foto", why(err))
    },
    photoTooBig() {
        notify.warning("Esa foto pesa mucho", "Elige una de menos de 5 MB.")
    },
    photoFormat() {
        notify.warning("Ese formato no nos sirve", "Usa una imagen .jpg, .png, .webp o .gif.")
    },
    emailCopied(email: string) {
        notify.success("Correo copiado", email, primary(Copy))
    },
    emailCopyFailed() {
        notify.error("No pudimos copiar el correo", "Selecciónalo y cópialo a mano.")
    },
    codeSuggested(code: string) {
        notify.info("Te pusimos un código", `${code} es el siguiente de la serie.`, primary(Hash))
    },
    codeFetchFailed() {
        notify.error("No pudimos traer el código", RETRY)
    },
    codeRequired() {
        notify.warning("Falta el código", "El estudiante necesita uno para guardarse.")
    },
    exportEmpty() {
        notify.warning("No hay nada para descargar", "Elige al menos un estudiante.")
    },
    exportNoColumns() {
        notify.warning("Falta elegir columnas", "Marca al menos una para descargar.")
    },
    exported(count: number, format: "Excel (.xlsx)" | "PDF (.pdf)" | "CSV (.csv)") {
        notify.success("Descargamos tu lista", `${students(count)} en ${format}.`, primary(Download))
    },
    exportFailed() {
        notify.error("No pudimos crear el archivo", RETRY)
    },
    withdrawn(count: number) {
        notify.success(count === 1 ? "Retiramos al estudiante" : `Retiramos ${count} estudiantes`, "Sus notas y asistencia quedan guardadas.", primary(UserMinus))
    },
    withdrawFailed(message: string) {
        notify.error("No pudimos retirar", message)
    },
    reactivated(count: number) {
        notify.success(count === 1 ? "Volvió a la clase" : `${count} volvieron a la clase`, "Con sus datos de antes.", primary(UserCheck))
    },
    reactivateFailed(message: string) {
        notify.error("No pudimos reincorporar", message)
    },
    transferred(count: number, className: string) {
        notify.success(count === 1 ? "Trasladamos al estudiante" : `Trasladamos ${count} estudiantes`, `Ahora en ${className}.`, primary(ArrowRightLeft))
    },
    transferFailed(message: string) {
        notify.error("No pudimos trasladar", message)
    },
}
