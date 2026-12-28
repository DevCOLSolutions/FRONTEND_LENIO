import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Switch } from "@workspace/ui/components/switch"
import { audienceOf, withAudience, withStudentData, type RecordAudience } from "@/lib/quality-records"
import type { QualityRecordSharing } from "@/types/quality-records"
import { QualityChoice, type QualityChoiceOption } from "../quality-choice"
import { QualityPeoplePicker } from "../quality-people-picker"

const CHOSEN: QualityChoiceOption<RecordAudience> = {
    value: "chosen",
    title: "Los responsables y a quien elijas",
    description: "Quien lo agrega, el responsable del proceso y administración de calidad.",
}
const ALL: QualityChoiceOption<RecordAudience> = { value: "all", title: "Todo el colegio", description: "Cualquier miembro del espacio." }
const RESERVED: QualityChoiceOption<RecordAudience> = {
    value: "reserved",
    title: "Reservado",
    description: "Para asuntos delicados, como salud o convivencia. Tampoco lo ve administración de calidad: solo quien lo agrega, el responsable del proceso y a quien elijas.",
}

interface AccessFieldsProps {
    sharing: QualityRecordSharing
    /** Puede abrirlo a todo el colegio. */
    canOpenToAll: boolean
    /** Ya tiene la marca de datos de estudiantes y la persona no puede quitarla. */
    lockStudentData?: boolean
    onChange: (sharing: QualityRecordSharing) => void
}

/** Quién ve el registro. */
export function QualityRecordAccessFields({ sharing, canOpenToAll, lockStudentData = false, onChange }: AccessFieldsProps) {
    const audience = audienceOf(sharing)
    const offersAll = audience === "all" || (canOpenToAll && !sharing.containsStudentData)
    return (
        <>
            <Field orientation="horizontal">
                <div className="space-y-1">
                    <FieldLabel htmlFor="quality-record-students">Tiene datos de estudiantes</FieldLabel>
                    <FieldDescription className="text-xs">
                        {lockStudentData ? "Solo el responsable del proceso o administración de calidad puede quitar esta marca." : "Nombres, notas o fotos. No se puede abrir a todo el colegio."}
                    </FieldDescription>
                </div>
                <Switch
                    id="quality-record-students"
                    checked={sharing.containsStudentData}
                    disabled={lockStudentData}
                    onCheckedChange={(checked) => onChange(withStudentData(sharing, checked))}
                />
            </Field>
            <QualityChoice
                label="Quién lo ve"
                value={audience}
                options={offersAll ? [CHOSEN, ALL, RESERVED] : [CHOSEN, RESERVED]}
                onChange={(next) => onChange(withAudience(sharing, next))}
            />
            {audience !== "all" && (
                <QualityPeoplePicker
                    id="quality-record-viewers"
                    label="También lo ven"
                    value={sharing.viewerUserIds}
                    onChange={(viewerUserIds) => onChange({ ...sharing, viewerUserIds })}
                />
            )}
        </>
    )
}
