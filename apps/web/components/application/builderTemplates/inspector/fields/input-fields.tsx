import { InputProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"

interface InputFieldsProps {
    props: InputProps
    onChange: (props: Partial<InputProps>) => void
}

export default function InputFields({ props, onChange }: InputFieldsProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <Label className="text-sm">Etiqueta</Label>
                <Input
                    value={props.label}
                    onChange={(e) => onChange({ label: e.target.value })}
                    className=""
                    placeholder="Ej: Nombre del acudiente"
                />
            </div>

            <div className="flex flex-col gap-1">
                <Label className="text-sm">Placeholder</Label>
                <Input
                    value={props.placeholder ?? ""}
                    onChange={(e) => onChange({ placeholder: e.target.value })}
                    className=""
                />
            </div>

            <div className="flex items-center justify-between">
                <Label className="text-sm">Obligatorio</Label>
                <Switch
                    checked={props.obligatorio ?? false}
                    onCheckedChange={(checked) => onChange({ obligatorio: checked })}
                />
            </div>

            <div className="flex items-center justify-between">
                <Label className="text-sm">Solo lectura</Label>
                <Switch
                    checked={props.soloLectura ?? false}
                    onCheckedChange={(checked) => onChange({ soloLectura: checked })}
                />
            </div>
        </div>
    )
}