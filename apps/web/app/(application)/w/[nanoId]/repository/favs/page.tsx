import React from "react"
import { Metadata } from "next"
import RepositoryContainer from "@/components/application/repository/repository-container"

export const metadata: Metadata = {
    title: "Favoritos | Repositorio",
    description: "Archivos y carpetas destacados en tu espacio de trabajo",
}

export default function RepositoryFavsPage() {
    return <RepositoryContainer initialSection="favorites" />
}
