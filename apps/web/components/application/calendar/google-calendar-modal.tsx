"use client"

import React, { useState } from "react"
import { GoogleCalendarSettings } from "./types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Separator } from "@workspace/ui/components/separator"
import { RefreshCw, Calendar } from "lucide-react"

interface GoogleCalendarModalProps {
  isOpen: boolean
  onClose: () => void
  settings: GoogleCalendarSettings
  onUpdateSettings: (newSettings: GoogleCalendarSettings) => void
}

export const GoogleCalendarModal: React.FC<GoogleCalendarModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [isSyncing, setIsSyncing] = useState(false)

  const handleToggleConnect = () => {
    onUpdateSettings({
      ...settings,
      isConnected: !settings.isConnected,
    })
  }

  const handleManualSync = () => {
    setIsSyncing(true)
    setTimeout(() => {
      setIsSyncing(false)
      onUpdateSettings({
        ...settings,
        lastSyncedAt: `Hoy a las ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      })
    }, 1200)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-background border border-border shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-600" /> Ajustes de Google Calendar
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Sincroniza tus clases y eventos escolares con tu cuenta institucional de Google.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Account Status Card */}
          <div className="p-3.5 rounded-xl border border-border bg-muted/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 font-bold text-sm">
                G
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground truncate">
                    {settings.connectedEmail}
                  </span>
                  {settings.isConnected && (
                    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 px-1.5 py-0">
                      Conectado
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {settings.isConnected
                    ? `Última sinc.: ${settings.lastSyncedAt || "Reciente"}`
                    : "No conectado"}
                </p>
              </div>
            </div>

            <Button
              variant={settings.isConnected ? "outline" : "default"}
              size="sm"
              onClick={handleToggleConnect}
              className="h-8 text-xs shrink-0"
            >
              {settings.isConnected ? "Desconectar" : "Conectar"}
            </Button>
          </div>

          {settings.isConnected && (
            <>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Opciones de sincronización
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleManualSync}
                  disabled={isSyncing}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                  {isSyncing ? "Sincronizando..." : "Sincronizar ahora"}
                </Button>
              </div>

              <Separator />

              {/* Sync Options */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">Sincronización automática</p>
                    <p className="text-[11px] text-muted-foreground">Reflejar cambios en tiempo real</p>
                  </div>
                  <Switch
                    checked={settings.autoSync}
                    onCheckedChange={(val) => onUpdateSettings({ ...settings, autoSync: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">Sincronizar Clases y Horarios</p>
                    <p className="text-[11px] text-muted-foreground">Exportar tus bloques de clase al calendario</p>
                  </div>
                  <Switch
                    checked={settings.syncClases}
                    onCheckedChange={(val) => onUpdateSettings({ ...settings, syncClases: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">Sincronizar Reuniones docentes</p>
                    <p className="text-[11px] text-muted-foreground">Comités de evaluación y reuniones institucionales</p>
                  </div>
                  <Switch
                    checked={settings.syncReuniones}
                    onCheckedChange={(val) => onUpdateSettings({ ...settings, syncReuniones: val })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">Sincronizar Exámenes y Entregas</p>
                    <p className="text-[11px] text-muted-foreground">Fechas límite de entregas de tareas</p>
                  </div>
                  <Switch
                    checked={settings.syncExamenes}
                    onCheckedChange={(val) => onUpdateSettings({ ...settings, syncExamenes: val })}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button onClick={onClose} className="h-8 text-xs !bg-[#19303E] !text-white">
            Guardar ajustes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
