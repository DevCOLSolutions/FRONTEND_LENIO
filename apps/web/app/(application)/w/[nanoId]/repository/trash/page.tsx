import React from "react"
import { Metadata } from "next"
import RepositoryContainer from "@/components/application/repository/repository-container"

export const metadata: Metadata = {
    title: "Papelera de reciclaje | Repositorio",
    description: "Elementos eliminados en retención de 30 días",
}

export default function RepositoryTrashPage() {
    return <RepositoryContainer initialSection="trash" />
}
