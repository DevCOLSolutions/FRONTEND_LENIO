import { Button } from "@workspace/ui/components/button"
import type { UnplacedMessage } from "@/lib/academic/timetable"

/** Un aviso con el botón que lleva a resolverlo. */
export function PendingNotice({ text, action, onClick }: { text: string; action?: string; onClick?: () => void }) {
    return (
        <div className="flex flex-col gap-3 rounded-lg border border-border p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-foreground">{text}</p>
            {action && (
                <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={onClick}>
                    {action}
                </Button>
            )}
        </div>
    )
}

const FIX_LABEL = { shifts: "Ver la jornada", hours: "Ver las horas" }

/** Lo que no cupo en el horario propuesto y por qué. */
export function UnplacedList({ messages, onFix }: { messages: UnplacedMessage[]; onFix: (tab: "shifts" | "hours") => void }) {
    if (messages.length === 0) return null
    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <h3 className="border-b border-border bg-muted/40 px-3 py-2 text-sm font-medium text-foreground">Lo que quedó por fuera</h3>
            <ul className="max-h-72 divide-y divide-border overflow-y-auto">
                {messages.map((m) => (
                    <li key={m.title} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="text-sm text-foreground">{m.title}</p>
                            {m.detail && <p className="text-xs text-muted-foreground">{m.detail}</p>}
                        </div>
                        {m.fix && (
                            <Button type="button" variant="outline" size="sm" className="shrink-0 self-start" onClick={() => onFix(m.fix!)}>
                                {FIX_LABEL[m.fix]}
                            </Button>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}
