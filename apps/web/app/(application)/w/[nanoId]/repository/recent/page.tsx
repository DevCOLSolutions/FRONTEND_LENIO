import React from "react"
import { Metadata } from "next"
import RepositoryContainer from "@/components/application/repository/repository-container"

export const metadata: Metadata = {
    title: "Recientes | Repositorio",
    description: "Archivos y documentos modificados recientemente",
}

export default function RepositoryRecentPage() {
    return <RepositoryContainer initialSection="recent" />
}
