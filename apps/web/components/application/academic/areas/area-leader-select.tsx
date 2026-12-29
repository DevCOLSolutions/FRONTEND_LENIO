"use client"

import { sileo } from "sileo"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useSetAreaLeader } from "@/hooks/academic/use-area-evaluations"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { getApiErrorMessage } from "@/lib/api/translator"

const NOBODY = "none"

/** Quién es jefe del área. Se guarda al elegirlo. */
export function AreaLeaderSelect({ areaId, leaderUserId }: { areaId: string; leaderUserId: string | null }) {
    const { data: members = [] } = useWorkspaceMembers()
    const setLeader = useSetAreaLeader()

    const choose = (value: string) =>
        setLeader.mutate(
            { areaId, userId: value === NOBODY ? null : value },
            {
                onSuccess: () => sileo.success({ title: value === NOBODY ? "El área quedó sin jefe" : "Guardamos el jefe de área" }),
                onError: (err) => sileo.error({ title: "No pudimos guardar el jefe de área", description: getApiErrorMessage(err) }),
            }
        )

    return (
        <div className="space-y-1.5">
            <Label>Jefe de área</Label>
            <Select value={leaderUserId ?? NOBODY} onValueChange={choose} disabled={setLeader.isPending}>
                <SelectTrigger className="w-full" aria-label="Jefe de área">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={NOBODY}>Sin jefe de área</SelectItem>
                    {members.map((m) => (
                        <SelectItem key={m.userId} value={m.userId}>
                            {m.fullName || m.email}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Puede decidir cómo evalúa su área, igual que el propietario y los administradores.</p>
        </div>
    )
}
