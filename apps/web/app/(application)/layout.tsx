import { AuthProvider } from "@/components/providers/auth-provider"
import { ModalProvider } from "@/components/providers/modal-provider"
import { IdentityConfirmationDialog } from "@/components/application/account/identity-confirmation-dialog"

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <ModalProvider />
            <IdentityConfirmationDialog />
            {children}
        </AuthProvider>
    )
}