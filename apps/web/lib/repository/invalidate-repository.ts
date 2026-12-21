import type { QueryClient } from "@tanstack/react-query"

/** Los documentos de Lenio Lab también se ven en el repositorio: al crearlos, cambiarlos o archivarlos hay que refrescar esas listas. */
export function invalidateRepositoryViews(queryClient: QueryClient) {
    for (const key of ["repository-nodes", "class-files", "repository-recent", "repository-shared-with-me", "repository-trash", "repository-node-detail", "favorites"]) {
        queryClient.invalidateQueries({ queryKey: [key] })
    }
}
