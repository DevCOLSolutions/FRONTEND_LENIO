"use client"

import React, { useState } from "react"
import { Conversation } from "./types"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { Switch } from "@workspace/ui/components/switch"
import {
  Mail,
  Phone,
  GraduationCap,
  BookOpen,
  FileText,
  BellOff,
  X,
  Copy,
  Check,
  Download,
  FolderOpen,
} from "lucide-react"

interface UserProfilePanelProps {
  conversation: Conversation
  onClose: () => void
}

export const UserProfilePanel: React.FC<UserProfilePanelProps> = ({ conversation, onClose }) => {
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  const { user, sharedFiles } = conversation

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(user.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  return (
    <div className="w-80 lg:w-88 border-l border-border bg-white flex flex-col h-full shrink-0 overflow-y-auto">
      {/* Top Header Bar */}
      <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
        <h3 className="text-sm font-semibold text-slate-900">Perfil del usuario</h3>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-7 w-7 text-slate-500 hover:text-slate-900">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-5 space-y-6">
        {/* Main Profile Info Card */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="relative">
            <Avatar className="h-20 w-20 border-2 border-slate-200 shadow-xs">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="text-lg bg-slate-100 font-semibold text-slate-700">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            {user.isOnline && (
              <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </div>

          <div>
            <h4 className="text-base font-semibold text-slate-900">{user.name}</h4>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <Badge variant="secondary" className="text-[11px] font-medium px-2 py-0.5">
                {user.role}
              </Badge>
              <span className="text-xs text-slate-500">&bull;</span>
              <span className="text-xs text-slate-500 font-medium">{user.departmentOrGrade}</span>
            </div>
          </div>

          {user.bio && (
            <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed text-balance">
              {user.bio}
            </p>
          )}
        </div>

        <Separator />

        {/* Información Básica */}
        <div className="space-y-3">
          <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Información básica
          </h5>

          <div className="space-y-2.5 text-xs">
            {/* Email */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50/70 border border-slate-100">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 font-medium">Correo institucional</p>
                  <p className="text-slate-800 font-medium truncate">{user.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopyEmail}
                className="h-6 w-6 text-slate-400 hover:text-slate-700 shrink-0"
                title="Copiar correo"
              >
                {copiedEmail ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>

            {/* Phone */}
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/70 border border-slate-100">
              <Phone className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-medium">Teléfono / Celular</p>
                <p className="text-slate-800 font-medium truncate">{user.phone}</p>
              </div>
            </div>

            {/* Grade / Dept */}
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/70 border border-slate-100">
              <GraduationCap className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 font-medium">Grado / Departamento</p>
                <p className="text-slate-800 font-medium truncate">{user.departmentOrGrade}</p>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Clases en común */}
        {user.commonClasses && user.commonClasses.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-slate-400" /> Clases en común
              </h5>
              <span className="text-[11px] text-slate-400 font-medium">{user.commonClasses.length}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {user.commonClasses.map((cls, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200/60"
                >
                  {cls}
                </span>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Archivos compartidos */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <FolderOpen className="h-3.5 w-3.5 text-slate-400" /> Archivos compartidos
            </h5>
            <span className="text-[11px] text-slate-400 font-medium">{sharedFiles.length}</span>
          </div>

          {sharedFiles.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-2">No hay archivos compartidos en este chat</p>
          ) : (
            <div className="space-y-2">
              {sharedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-2 rounded-lg border border-slate-200/70 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="p-1.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-400">{file.size} &bull; {file.date}</p>
                    </div>
                  </div>

                  <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-700 shrink-0">
                    <Download className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Ajustes rápidos */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellOff className="h-4 w-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-700">Silenciar notificaciones</span>
            </div>
            <Switch checked={isMuted} onCheckedChange={setIsMuted} />
          </div>
        </div>
      </div>
    </div>
  )
}
