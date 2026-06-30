import { useParams, usePathname, useRouter } from "next/navigation"

export function useSidebarNavigation() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const pathname = usePathname()

    const navigate = (path: string) => {
        router.push(`/w/${nanoId}/${path}`)
    }

    const isActive = (path: string) => {
        const baseUrl = `/w/${nanoId}`
        if (path === "") return pathname === baseUrl
        return pathname.startsWith(`${baseUrl}/${path}`)
    }

    return { nanoId, navigate, isActive }
}