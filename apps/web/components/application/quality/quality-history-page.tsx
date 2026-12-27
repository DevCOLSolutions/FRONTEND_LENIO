import { ListPageTemplate } from "@/components/application/layouts"
import { QualityHistory } from "./quality-history"

export function QualityHistoryPage() {
    return (
        <ListPageTemplate title="Historial" description="Quién hizo cada cambio, cuándo y por qué. Nadie puede modificarlo ni borrarlo.">
            <QualityHistory />
        </ListPageTemplate>
    )
}
