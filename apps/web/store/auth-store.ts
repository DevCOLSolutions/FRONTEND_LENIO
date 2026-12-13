import { create } from "zustand"
import { AuthResponse } from "@/types/auth"

export interface AuthUser {
    id?: string
    publicId: string
    email: string
    firstName: string
    lastName: string
    name: string
    role?: string
    isOnboarded: boolean
    primaryWorkspaceId?: string | null
}

interface AuthStore {
    user: AuthUser | null
    accessToken: string | null
    setUser: (user: (Omit<AuthUser, "name"> & { name?: string }) | null) => void
    setAccessToken: (token: string | null) => void
    setAuth: (auth: AuthResponse) => void
    clearAuth: () => void
}

function formatFullName(firstName?: string, lastName?: string, fallback = ""): string {
    const fullName = `${firstName ?? ""} ${lastName ?? ""}`.trim()
    return fullName || fallback
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,
    accessToken: null,
    setUser: (user) =>
        set({
            user: user
                ? {
                      ...user,
                      name: user.name || formatFullName(user.firstName, user.lastName, user.email),
                  }
                : null,
        }),
    setAccessToken: (accessToken) => set({ accessToken }),
    setAuth: (auth) =>
        set({
            accessToken: auth.accessToken,
            user: {
                publicId: auth.publicId,
                email: auth.email,
                firstName: auth.firstName,
                lastName: auth.lastName,
                name: formatFullName(auth.firstName, auth.lastName, auth.email),
                isOnboarded: auth.isOnboarded,
                primaryWorkspaceId: auth.primaryWorkspaceId,
            },
        }),
    clearAuth: () => set({ user: null, accessToken: null }),
}))