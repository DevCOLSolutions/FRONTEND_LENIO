import { TitleProps, TituloNivel } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface TitleFieldsProps {
    props: TitleProps
    onChange: (props: Partial<TitleProps>) => void
}

export default function TitleFields({ props, onChange }: TitleFieldsProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <Label className="text-xs">Texto</Label>
                <Input
                    value={props.value}
                    onChange={(e) => onChange({ value: e.target.value })}
                    className=""
                    placeholder="Título del formato"
                />
            </div>

            <div className="flex flex-col gap-1">
                <Label className="text-xs">Nivel de encabezado</Label>
                <Select
                    value={String(props.level)}
                    onValueChange={(value) => onChange({ level: Number(value) as TituloNivel })}
                >
                    <SelectTrigger className="">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">Título principal (H1)</SelectItem>
                        <SelectItem value="2">Título secundario (H2)</SelectItem>
                        <SelectItem value="3">Título menor (H3)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}