import { Button } from "@workspace/ui/components/button"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Workspace para la educación - Lenio",
}

export default function Page() {
  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 className="font-medium">Lenio</h1>
          <p>Tu espacio de trabajo para la educación</p>
          <Link href="/auth">
            <Button className="mt-2">Auth</Button>
          </Link>
        </div>
      </div >
    </div >
  )
}
