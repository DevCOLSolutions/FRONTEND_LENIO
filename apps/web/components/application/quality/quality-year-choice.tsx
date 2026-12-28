import type { QualityYearGrouping } from "@/types/quality"
import { QualityChoice, type QualityChoiceOption } from "./quality-choice"

type Choice = QualityYearGrouping | "PerProcess"

const OPTIONS: QualityChoiceOption<Choice>[] = [
    { value: "AcademicYear", title: "Año escolar", description: "Los años escolares de tu colegio. Cada uno se cierra cuando tú lo cierras." },
    { value: "CalendarYear", title: "Año calendario", description: "De enero a diciembre. Se cierra solo al terminar." },
    { value: "PerProcess", title: "Elegir en cada proceso", description: "Por ejemplo, matrículas por año escolar y financiera por año calendario." },
]

interface YearChoiceProps {
    /** Vacío si se elige en cada proceso. */
    value: QualityYearGrouping | null
    onChange: (value: QualityYearGrouping | null) => void
}

/** Con qué año se agrupan los registros de todo el colegio. */
export function QualityYearChoice({ value, onChange }: YearChoiceProps) {
    return (
        <QualityChoice
            label="¿Con qué año agrupamos los registros?"
            value={value ?? "PerProcess"}
            options={OPTIONS}
            onChange={(next) => onChange(next === "PerProcess" ? null : next)}
        />
    )
}
