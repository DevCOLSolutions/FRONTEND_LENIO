"use client"

import React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { studentColor } from "@/lib/student-color"
import { useStudentPhotoUrl } from "@/hooks/classes/use-student-photo"
import { cn } from "@workspace/ui/lib/utils"

export interface StudentAvatarProps {
    src?: string | null
    firstName?: string
    lastName?: string
    fullName?: string
    className?: string
    fallbackClassName?: string
    alt?: string
}

export function StudentAvatar({
    src,
    firstName = "",
    lastName = "",
    fullName = "",
    className = "size-8.5 shrink-0 ring-1 ring-border/60",
    fallbackClassName = "text-xs font-medium",
    alt,
}: StudentAvatarProps) {
    const photoUrl = useStudentPhotoUrl(src)

    const displayName = fullName || `${firstName} ${lastName}`.trim()
    const initials = (
        (firstName?.[0] || "") + (lastName?.[0] || "") ||
        (displayName?.[0] || "")
    ).toUpperCase() || "E"

    return (
        <Avatar className={className}>
            {photoUrl ? (
                <AvatarImage
                    src={photoUrl}
                    alt={alt || displayName}
                    className="object-cover"
                />
            ) : null}
            <AvatarFallback className={cn("select-none", fallbackClassName)} style={studentColor(firstName || displayName, lastName)}>
                {initials}
            </AvatarFallback>
        </Avatar>
    )
}
