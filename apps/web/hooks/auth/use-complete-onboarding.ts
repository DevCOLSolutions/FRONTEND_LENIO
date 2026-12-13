import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { CompleteOnboardingDto, CompleteOnboardingResponse } from "@/types/auth"

export function useCompleteOnboarding() {
    const queryClient = useQueryClient()
    const setUser = useAuthStore((s) => s.setUser)

    return useMutation({
        mutationFn: async (payload: CompleteOnboardingDto) => {
            const data = await apiClient.post<CompleteOnboardingResponse>("/auth/complete-onboarding", payload)
            setUser(data)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["me"] })
        },
    })
}
