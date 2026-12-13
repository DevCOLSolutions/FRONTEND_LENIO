import React from "react"
import { Metadata } from "next"
import RepositoryContainer from "@/components/application/repository/repository-container"

export const metadata: Metadata = {
    title: "Compartidos conmigo | Repositorio",
    description: "Archivos y carpetas compartidos en tu espacio de trabajo",
}

export default function RepositorySharedPage() {
    return <RepositoryContainer initialSection="shared" />
}
