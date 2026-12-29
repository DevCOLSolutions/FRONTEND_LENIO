"use client"

import { useState } from "react"
import { Loader2, UserPlus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { useInviteTeachers, useSchoolTeachers, type InviteTeachersResult } from "@/hooks/academic/use-school-teachers"
import { readTeacherEmails } from "@/lib/academic/teacher-emails"
import { getApiErrorMessage } from "@/lib/api/translator"

type Role = "Member" | "Admin"
const people = (n: number) => (n === 1 ? "1 persona" : `${n} personas`)

/** Invita a una o a varias personas al colegio pegando sus correos. Trae su propio botón. */
export function InviteTeachersDialog({ variant = "default" }: { variant?: "default" | "outline" }) {
    const [open, setOpen] = useState(false)
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={variant} className="shrink-0 self-start sm:self-auto">
                    <UserPlus className="size-4" />
                    Invitar docentes
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">{open && <InviteForm onClose={() => setOpen(false)} />}</DialogContent>
        </Dialog>
    )
}

function InviteForm({ onClose }: { onClose: () => void }) {
    const { teachers, seats } = useSchoolTeachers()
    const invite = useInviteTeachers()
    const [text, setText] = useState("")
    const [role, setRole] = useState<Role>("Member")
    const { valid, invalid, personal } = readTeacherEmails(text)
    // Quien ya está en el colegio, o ya tiene invitación, no ocupa otro cupo.
    const newcomers = valid.filter((email) => !teachers.some((t) => t.status !== "expired" && t.email.toLowerCase() === email)).length

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            notify(await invite.mutateAsync({ emails: valid, role }))
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos enviar las invitaciones", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
                <DialogTitle>Invitar docentes</DialogTitle>
                <DialogDescription>
                    Escribe un correo o pega la lista completa. Mientras aceptan, ya puedes asignarles sus clases.
                </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
                <Label htmlFor="teacher-emails">Correos</Label>
                <Textarea
                    id="teacher-emails"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={"ana@colegio.edu.co\nluis@colegio.edu.co"}
                    rows={6}
                    autoFocus
                    aria-describedby="teacher-emails-help"
                    aria-invalid={invalid.length > 0}
                    className="max-h-64"
                />
                <div id="teacher-emails-help" className="space-y-1 text-xs text-muted-foreground" aria-live="polite">
                    {invalid.length > 0 ? (
                        <p className="text-destructive">Revisa lo que no parece un correo: {invalid.slice(0, 5).join(", ")}</p>
                    ) : personal.length > 0 ? (
                        <p>
                            {personal.length === 1 ? "1 correo es personal: sirve" : `${personal.length} correos son personales: sirven`}, pero recomendamos los del
                            colegio: si alguien se retira, la cuenta sigue siendo de la institución.
                        </p>
                    ) : (
                        <p>Recomendamos los correos institucionales.</p>
                    )}
                    <p className={newcomers > seats.free ? "text-destructive" : undefined}>
                        {valid.length > 0 && `${valid.length === 1 ? "1 correo" : `${valid.length} correos`} · `}
                        {seats.free === 1 ? "Queda 1 cupo" : `Quedan ${seats.free} cupos`} de {seats.max}
                    </p>
                </div>
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="teacher-role">Permisos</Label>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                    <SelectTrigger id="teacher-role" className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Member">Docente: solo ve sus clases</SelectItem>
                        <SelectItem value="Admin">Administrador: organiza todo el colegio</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose} disabled={invite.isPending}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={valid.length === 0 || invalid.length > 0 || invite.isPending}>
                    {invite.isPending && <Loader2 className="size-4 animate-spin" />}
                    {valid.length > 1 ? `Invitar a ${valid.length}` : "Invitar"}
                </Button>
            </DialogFooter>
        </form>
    )
}

function notify({ invited, alreadyMembers, alreadyInvited, emailsSent }: InviteTeachersResult) {
    const skipped = [
        alreadyMembers.length > 0 && `${people(alreadyMembers.length)} ya ${alreadyMembers.length === 1 ? "pertenece" : "pertenecen"} al colegio.`,
        alreadyInvited.length > 0 && `${people(alreadyInvited.length)} ya ${alreadyInvited.length === 1 ? "tenía" : "tenían"} una invitación.`,
    ]
        .filter(Boolean)
        .join(" ")
    if (invited.length === 0) {
        sileo.info({ title: "No enviamos invitaciones nuevas", description: skipped })
    } else if (!emailsSent) {
        sileo.warning({ title: "No salieron los correos", description: "Las invitaciones quedaron creadas. Envíalas de nuevo en unos minutos." })
    } else {
        sileo.success({ title: `Invitamos a ${people(invited.length)}`, description: skipped || "Tienen 7 días para aceptar." })
    }
}
