"use client"

import React from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { CalendarEventType } from "@/types/agenda"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Globe2,
  Building2,
  Filter,
  RefreshCw,
  GraduationCap,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

export const CalendarHeader: React.FC = () => {
  const {
    currentDateLabel,
    viewMode,
    setViewMode,
    handlePrev,
    handleNext,
    handleToday,
    isUnified,
    setIsUnified,
    selectedType,
    setSelectedType,
    openCreateEvent,
    isLoading,
    refetch,
  } = useCalendarContext()

  return (
    <div className="p-4 border-b border-border bg-background flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 shrink-0">
      {/* 1. Título y Controles de Navegación */}
      <div className="flex items-center gap-3.5 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-foreground" /> Calendar
          </h2>
          <p className="text-xs text-muted-foreground font-medium">{currentDateLabel}</p>
        </div>

        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrev}
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background rounded-lg cursor-pointer"
            title="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToday}
            className="h-7 px-2.5 text-xs font-semibold text-foreground hover:bg-background rounded-lg cursor-pointer"
          >
            Hoy
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background rounded-lg cursor-pointer"
            title="Siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Botón Refrescar */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => refetch()}
          className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
          title="Actualizar eventos"
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
        </Button>
      </div>

      {/* 2. Barra de Herramientas y Filtros */}
      <div className="flex items-center gap-2.5 flex-wrap justify-between xl:justify-end">
        {viewMode !== "academic" && (
          <>
            {/* Toggle Modo Unificado vs Espacio Actual */}
            <div
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer",
                isUnified
                  ? "bg-primary/5 border-primary/30 text-primary"
                  : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setIsUnified(!isUnified)}
            >
              {isUnified ? (
                <Globe2 className="size-3.5 text-primary" />
              ) : (
                <Building2 className="size-3.5" />
              )}
              <span>{isUnified ? "Agenda Unificada" : "Espacio Actual"}</span>
              <Switch
                checked={isUnified}
                onCheckedChange={setIsUnified}
                className="scale-75"
              />
            </div>

            {/* Filtro por Tipo de Evento */}
            <div className="w-36">
              <Select
                value={String(selectedType)}
                onValueChange={(val) => setSelectedType(Number(val))}
              >
                <SelectTrigger className="bg-muted/40 border-border rounded-xl cursor-pointer">
                  <div className="flex items-center gap-1.5 truncate">
                    <Filter className="size-3 text-muted-foreground shrink-0" />
                    <SelectValue placeholder="Todos los tipos" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-background">
                  <SelectItem value="0" className="cursor-pointer text-xs">Todos los tipos</SelectItem>
                  <SelectItem value={String(CalendarEventType.Class)} className="cursor-pointer text-xs">Clases</SelectItem>
                  <SelectItem value={String(CalendarEventType.Exam)} className="cursor-pointer text-xs">Exámenes</SelectItem>
                  <SelectItem value={String(CalendarEventType.Deadline)} className="cursor-pointer text-xs">Entregas</SelectItem>
                  <SelectItem value={String(CalendarEventType.Meeting)} className="cursor-pointer text-xs">Reuniones</SelectItem>
                  <SelectItem value={String(CalendarEventType.Holiday)} className="cursor-pointer text-xs">Feriados</SelectItem>
                  <SelectItem value={String(CalendarEventType.Extracurricular)} className="cursor-pointer text-xs">Extracurriculares</SelectItem>
                  <SelectItem value={String(CalendarEventType.Personal)} className="cursor-pointer text-xs">Personales</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {/* Selector de 5 Vistas (incluye Académico) */}
        <div className="flex items-center p-1 bg-muted/60 rounded-xl">
          <button
            onClick={() => setViewMode("month")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer",
              viewMode === "month"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Mes
          </button>
          <button
            onClick={() => setViewMode("week")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer",
              viewMode === "week"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Semana
          </button>
          <button
            onClick={() => setViewMode("day")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer",
              viewMode === "day"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Día
          </button>
          <button
            onClick={() => setViewMode("agenda")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer",
              viewMode === "agenda"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Agenda
          </button>
          <button
            onClick={() => setViewMode("academic")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer flex items-center gap-1.5",
              viewMode === "academic"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <GraduationCap className="size-3.5" />
            <span>Académico</span>
          </button>
        </div>

        {/* Botón Nuevo Evento */}
        <Button
          size="sm"
          onClick={() => openCreateEvent()}
          className="h-8 text-xs !bg-[#19303E] !text-white rounded-xl gap-1.5 font-medium shadow-2xs cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Nuevo evento</span>
        </Button>
      </div>
    </div>
  )
}
