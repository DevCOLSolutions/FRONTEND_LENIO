import Link from "next/link"
import { Button } from "@workspace/ui/components/button"
import { Home } from "lucide-react"

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-background">
            <h1 className="text-6xl font-bold tracking-tight text-primary">404</h1>
            <h2 className="mt-4 text-xl font-semibold">Página no encontrada</h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                La página que estás buscando no existe o fue movida.
            </p>
            <Link href="/" className="mt-6">
                <Button className="gap-2">
                    <Home className="size-4" />
                    Volver al inicio
                </Button>
            </Link>
        </div>
    )
}
