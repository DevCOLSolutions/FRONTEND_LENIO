"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

export default function MensajesPageRedirect() {
  const { nanoId } = useParams<{ nanoId: string }>()
  const router = useRouter()

  useEffect(() => {
    if (nanoId) {
      router.replace(`/w/${nanoId}/inbox`)
    }
  }, [nanoId, router])

  return null
}
