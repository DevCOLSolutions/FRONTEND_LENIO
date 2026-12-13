import React from "react"
import { Metadata } from "next"
import RepositoryContainer from "@/components/application/repository/repository-container"

export const metadata: Metadata = {
    title: "Favoritos | Repositorio",
}

export default function RepositoryFavoritesAliasPage() {
    return <RepositoryContainer initialSection="favorites" />
}
