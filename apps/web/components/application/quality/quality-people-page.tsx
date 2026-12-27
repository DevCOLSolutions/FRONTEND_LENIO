"use client"

import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { QualityAdministrators } from "./quality-administrators"

export function QualityPeoplePage() {
    const { data } = useQualityStatus()
    return (
        <ListPageTemplate title="Personas y cargos" description="Quién administra la calidad en tu institución.">
            <QualityAdministrators canEdit={Boolean(data?.canActivate && data.status === "Active")} />
        </ListPageTemplate>
    )
}
