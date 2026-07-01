import { AuthProvider } from "@/components/providers/auth-provider"
import { ModalProvider } from "@/components/providers/modal-provider"

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <ModalProvider />
            {children}
        </AuthProvider>
    )
}