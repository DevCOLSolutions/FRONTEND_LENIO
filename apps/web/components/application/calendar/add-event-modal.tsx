"use client"

import React, { useState, useEffect } from "react"
import { CalendarEvent, EventType } from "./types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Calendar } from "lucide-react"

interface AddEventModalProps {
  isOpen: boolean
  onClose: () => void
  initialDateStr?: string | null
  onAddEvent: (evt: CalendarEvent) => void
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  isOpen,
  onClose,
  initialDateStr,
  onAddEvent,
}) => {
  const todayStr = new Date().toISOString().split("T")[0]

  const [title, setTitle] = useState("")
  const [type, setType] = useState<EventType>("clase")
  const [date, setDate] = useState(initialDateStr || todayStr)
  const [startTime, setStartTime] = useState("08:00")
  const [endTime, setEndTime] = useState("09:30")
  const [courseName, setCourseName] = useState("")
  const [locationOrLink, setLocationOrLink] = useState("")
  const [description, setDescription] = useState("")

  useEffect(() => {
    if (initialDateStr) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- precarga la fecha seleccionada al abrir el modal
      setDate(initialDateStr)
    }
  }, [initialDateStr])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return

    const newEvt: CalendarEvent = {
      id: `evt-${Date.now()}`,
      title: title.trim(),
      type,
      date,
      startTime,
      endTime,
      courseName: courseName.trim() || undefined,
      locationOrLink: locationOrLink.trim() || undefined,
      description: description.trim() || undefined,
    }

    onAddEvent(newEvt)
    // Reset form
    setTitle("")
    setType("clase")
    setCourseName("")
    setLocationOrLink("")
    setDescription("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-background border border-border shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-foreground" /> Nuevo Evento
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Agenda una clase, reunión, examen o entrega en tu calendario.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 py-1">
          {/* Title */}
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-foreground">Título del evento *</Label>
            <Input
              type="text"
              required
              placeholder="Ej. Clase de repaso de Física"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-muted/40 border-border"
            />
          </div>

          {/* Type & Course */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-foreground">Tipo de evento</Label>
              <Select value={type} onValueChange={(val) => setType(val as EventType)}>
                <SelectTrigger className="bg-muted/40 border-border">
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  <SelectItem value="clase">Clase</SelectItem>
                  <SelectItem value="reunion">Reunión</SelectItem>
                  <SelectItem value="examen">Examen</SelectItem>
                  <SelectItem value="entrega">Entrega de tarea</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-foreground">Asignatura / Curso</Label>
              <Input
                type="text"
                placeholder="Ej. Física 10°A"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="bg-muted/40 border-border"
              />
            </div>
          </div>

          {/* Date, Start Time, End Time */}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-foreground">Fecha *</Label>
              <Input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-muted/40 border-border px-2"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-foreground">Hora inicio</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-muted/40 border-border px-2"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-foreground">Hora fin</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-muted/40 border-border px-2"
              />
            </div>
          </div>

          {/* Location or Link */}
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-foreground">Ubicación o Enlace de reunión</Label>
            <Input
              type="text"
              placeholder="Ej. Aula 204 o meet.google.com/abc-def"
              value={locationOrLink}
              onChange={(e) => setLocationOrLink(e.target.value)}
              className="bg-muted/40 border-border"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-foreground">Descripción / Notas</Label>
            <Textarea
              placeholder="Detalles sobre temas a tratar, indicaciones para estudiantes, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-xs bg-muted/40 border-border min-h-16 resize-none"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 text-xs border-border"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-9 text-xs !bg-[#19303E] !text-white font-medium"
            >
              Guardar evento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
