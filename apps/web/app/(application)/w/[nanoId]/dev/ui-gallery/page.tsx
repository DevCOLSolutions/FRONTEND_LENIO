import { notFound } from "next/navigation"
import { UiGalleryClient } from "@/components/application/dev/ui-gallery-client"

export default function DevUiGalleryPage() {
    if (process.env.NODE_ENV !== "development") {
        notFound()
    }
    return <UiGalleryClient />
}

