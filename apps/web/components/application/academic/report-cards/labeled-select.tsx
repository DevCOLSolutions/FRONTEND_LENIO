import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface LabeledSelectProps {
    id: string
    label: string
    value: string | undefined
    options: { value: string; label: string }[]
    onChange: (value: string) => void
}

export function LabeledSelect({ id, label, value, options, onChange }: LabeledSelectProps) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className="w-full"><SelectValue placeholder="Elige" /></SelectTrigger>
                <SelectContent>
                    {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
            </Select>
        </div>
    )
}
