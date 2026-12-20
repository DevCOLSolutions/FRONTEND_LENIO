"use client"

import React, { useState } from "react"
import { ArrowLeft, ArrowRight, CalendarCheck2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Spinner } from "@workspace/ui/components/spinner"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { useCreateOnboardingAcademicYear } from "@/hooks/academic/use-create-onboarding-academic-year"
import { NEW_SCHOOL_YEAR_START } from "@/lib/academic/new-school-year"
import { isValidSchoolYearRange, schoolYearName, startYearOptions } from "@/lib/academic/onboarding-school-year"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useOnboardingStore } from "@/store/onboarding-store"
import type { CalendarType } from "@/types/academic-year"
import { RequiredMark } from "./required-mark"
import { StepBody, StepFooter, StepHeader } from "./step-layout"

/**
 * El año escolar lo elige la persona: Lenio no lo inventa. Según el calendario del colegio se llama `2026` (calendario A)
 * o `2026-2027` (calendario B), y se puede omitir; en ese caso el espacio queda sin año hasta que lo cree desde la configuración.
 */
export const StepSchoolYear: React.FC = () => {
  const { formData, updateFormData, nextStep, prevStep, preview } = useOnboardingStore()
  const createYear = useCreateOnboardingAcademicYear(formData.createdWorkspacePublicId)

  // El año actual se lee una sola vez, al montar el paso.
  const [currentYear] = useState(() => new Date().getFullYear())
  const [startYear, setStartYear] = useState(String(currentYear))
  const [calendar, setCalendar] = useState<CalendarType | "">("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const name = calendar ? schoolYearName(Number(startYear), calendar) : ""
  const canSubmit = Boolean(calendar) && isValidSchoolYearRange(startDate, endDate) && !createYear.isPending
  const alreadyCreated = formData.academicYearName

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit || !calendar) return
    setErrorMessage(null)

    if (preview) {
      updateFormData({ academicYearName: name, academicYearSkipped: false })
      nextStep()
      return
    }

    try {
      const created = await createYear.mutateAsync({
        name,
        yearNumber: Number(startYear),
        calendarType: calendar,
        ...NEW_SCHOOL_YEAR_START,
        startDate,
        endDate,
      })
      updateFormData({ academicYearName: created.name ?? name, academicYearSkipped: false })
      nextStep()
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, "No pudimos crear el año escolar. Revisa las fechas e inténtalo de nuevo."))
    }
  }

  function handleSkip() {
    updateFormData({ academicYearSkipped: true })
    nextStep()
  }

  if (alreadyCreated) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <StepBody>
          <StepHeader title="Tu año escolar" description="Ya lo dejamos listo." />
          <div className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 p-4">
            <CalendarCheck2 className="size-6 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-sm text-foreground">
              Tu año escolar <span className="font-medium">{alreadyCreated}</span> está creado y quedó en planeación: se activa solo cuando crees tu primera clase. Puedes cambiarlo después en la configuración.
            </p>
          </div>
        </StepBody>
        <StepFooter>
          <Button type="button" variant="outline" onClick={prevStep} className="gap-1.5">
            <ArrowLeft className="size-4" />
            Atrás
          </Button>
          <Button type="button" onClick={nextStep} className="gap-2">
            Continuar
            <ArrowRight className="size-4" />
          </Button>
        </StepFooter>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <StepBody>
        <StepHeader
          title="Tu año escolar"
          description="Cuéntanos con qué año escolar vas a empezar. Depende del calendario de tu colegio."
        />

        <div className="mx-auto w-full max-w-md space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="school-year-start">
                Año en que empieza <RequiredMark />
              </Label>
              <Select value={startYear} onValueChange={setStartYear}>
                <SelectTrigger id="school-year-start" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {startYearOptions(currentYear).map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-year-calendar">
                Calendario <RequiredMark />
              </Label>
              <Select value={calendar} onValueChange={(value: CalendarType) => setCalendar(value)}>
                <SelectTrigger id="school-year-calendar" className="w-full">
                  <SelectValue placeholder="Elige uno" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Calendario A</SelectItem>
                  <SelectItem value="B">Calendario B</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <p className="rounded-lg border border-border p-3 text-xs text-muted-foreground">
            {name ? (
              <>
                Tu año escolar se llamará <span className="font-medium text-foreground">{name}</span>.{" "}
              </>
            ) : null}
            El calendario A corre dentro de un mismo año (2026); el B abarca dos (2026-2027).
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="school-year-from">
                Fecha de inicio <RequiredMark />
              </Label>
              <DatePicker id="school-year-from" value={startDate} onChange={setStartDate} placeholder="Elegir fecha" className="w-full" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-year-to">
                Fecha de finalización <RequiredMark />
              </Label>
              <DatePicker
                id="school-year-to"
                value={endDate}
                onChange={setEndDate}
                minDate={parseLocalDate(startDate)}
                placeholder="Elegir fecha"
                className="w-full"
              />
            </div>
          </div>

          <p className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            Tu año escolar quedará en planeación y se activa solo cuando crees tu primera clase. Puedes omitir este paso y crearlo después desde la configuración; lo necesitarás para crear tus clases.
          </p>

          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
        </div>
      </StepBody>

      <StepFooter>
        <Button type="button" variant="outline" onClick={prevStep} disabled={createYear.isPending} className="gap-1.5">
          <ArrowLeft className="size-4" />
          Atrás
        </Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={handleSkip} disabled={createYear.isPending}>
            Omitir por ahora
          </Button>
          <Button type="submit" disabled={!canSubmit} className="gap-2">
            {createYear.isPending ? <Spinner /> : null}
            Crear mi año escolar
            {!createYear.isPending && <ArrowRight className="size-4" />}
          </Button>
        </div>
      </StepFooter>
    </form>
  )
}
