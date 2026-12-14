/**
 * Quién puede gestionar un documento (editar, guardar, publicar, archivar, eliminar):
 * su autor o quien administra el espacio de trabajo. Es el mismo criterio del backend;
 * allá se valida de verdad, aquí solo se usa para no ofrecer acciones que fallarían.
 */
const MANAGER_ROLES = ["owner", "admin"]

export function canManageDocument(input: { authorId?: string | null; userId?: string | null; role?: string | null }): boolean {
    if (input.role && MANAGER_ROLES.includes(input.role.toLowerCase())) return true
    return Boolean(input.authorId && input.userId && input.authorId === input.userId)
}
