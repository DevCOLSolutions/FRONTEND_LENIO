import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useAuthStore } from "@/store/auth-store"
import { UserMe } from "@/types/user"

export function useMe() {
    const isOnboarded = useAuthStore((s) => s.user?.isOnboarded)

    // Si ya sabemos en memoria que el usuario está pendiente de onboarding (false), no consultamos /auth/me
    const isExplicitlyNotOnboarded = isOnboarded === false

    return useQuery({
        queryKey: queryKeys.auth.me(),
        queryFn: async () => {
            return await apiClient.get<UserMe>("/auth/me")
        },
        enabled: !isExplicitlyNotOnboarded,
        retry: false,
    })
}