"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { apiClient } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { Row } from "./account-ui"

interface TrustedDevice {
    id: string
    name: string
    expiresAtUtc: string
    isCurrent: boolean
}

export const TRUSTED_DEVICES_KEY = ["auth", "trusted-devices"]

/** Equipos en los que no se pide el número de la app. */
export function TrustedDevices() {
    const queryClient = useQueryClient()
    const { data: devices } = useQuery({
        queryKey: TRUSTED_DEVICES_KEY,
        queryFn: () => apiClient.get<TrustedDevice[]>("/auth/trusted-devices"),
    })
    const remove = useMutation({
        mutationFn: (id: string) => apiClient.delete(`/auth/trusted-devices/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: TRUSTED_DEVICES_KEY }),
        onError: (error) => sileo.error({ title: getApiErrorMessage(error, "No pudimos quitar el equipo.") }),
    })

    if (!devices?.length) return null

    return (
        <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Equipos de confianza</p>
            {devices.map((device) => (
                <Row
                    key={device.id}
                    title={device.isCurrent ? `${device.name} (este equipo)` : device.name}
                    description={`No pide el número hasta el ${new Date(device.expiresAtUtc).toLocaleDateString("es-CO")}.`}
                >
                    <Button type="button" variant="outline" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(device.id)}>
                        Quitar
                    </Button>
                </Row>
            ))}
        </div>
    )
}
