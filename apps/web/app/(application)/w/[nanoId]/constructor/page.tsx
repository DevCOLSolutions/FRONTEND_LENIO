"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

export default function ConstructorRedirectPage() {
  const { nanoId } = useParams<{ nanoId: string }>()
  const router = useRouter()

  useEffect(() => {
    if (nanoId) {
      router.replace(`/w/${nanoId}/forms`)
    }
  }, [nanoId, router])

  return null
}
