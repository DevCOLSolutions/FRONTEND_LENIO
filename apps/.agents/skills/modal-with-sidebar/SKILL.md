---
name: modal-with-sidebar
description: >-
  Estándar y lineamientos canónicos para crear modales y diálogos con navegación interna mediante sidebar vertical en Lenio. Usar siempre que se implementen modales multipaso, formularios complejos o diálogos de configuración por pestañas (como registro de estudiantes, edición de grados, ajustes de entidades).
---

# Modal with Sidebar UI Guidelines (Lenio Design System)

Esta guía establece el estándar oficial para la creación de **modales y diálogos con sidebar lateral vertical** en la plataforma **Lenio**. Está inspirado directamente en el patrón del diálogo de registro de estudiantes ([`student-register-dialog.tsx`](file:///c:/Users/cetit/Desktop/Lenio/frontend/apps/web/components/application/settings/institutional/student-register-dialog.tsx)) y garantiza una experiencia de usuario sobria, eficiente y 100% consistente con **shadcn/ui**.

---

## 1. Cuándo Utilizar Este Patrón

Utiliza un modal con sidebar cuando:
- La entidad tiene más de 5-6 campos divididos en categorías lógicas (ej. *Información general*, *Áreas*, *Asignaturas*, *Configuración avanzada*).
- Se implementa un flujo paso a paso (wizard o formulario guiado) donde el usuario necesita saber en qué etapa se encuentra y qué información falta.
- Se requiere una vista modal de ajustes con diferentes paneles o pestañas que no caben cómodamente en una hilera horizontal de tabs.

---

## 2. Anatomía y Estructura del Modal

El contenedor principal del diálogo debe usar una altura fija relativa y eliminar el padding por defecto para permitir que el sidebar y el contenido principal se extiendan hasta los bordes:

```tsx
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="sm:max-w-3xl w-[95vw] h-[80vh] max-h-[640px] p-0 gap-0 overflow-hidden flex flex-col border border-border bg-card">
    {/* 1. Header Fijo Superior */}
    <DialogHeader className="px-6 py-4 border-b border-border text-left shrink-0">
      <DialogTitle className="text-base font-semibold text-foreground">
        Título de la Entidad o Modal
      </DialogTitle>
      <DialogDescription className="text-xs text-muted-foreground">
        Descripción clara y concisa del propósito del modal.
      </DialogDescription>
    </DialogHeader>

    {/* 2. Cuerpo Flexible con Sidebar + Contenido */}
    <div className="flex-1 flex min-h-0 overflow-hidden">
      {/* Sidebar Lateral Izquierdo */}
      <aside className="w-52 shrink-0 border-r border-border bg-muted/20 p-3 flex flex-col justify-between overflow-y-auto">
        ...
      </aside>

      {/* Panel de Contenido Activo */}
      <main className="flex-1 min-w-0 overflow-y-auto p-5">
        ...
      </main>
    </div>

    {/* 3. Footer Fijo Inferior */}
    <DialogFooter className="px-6 py-3 border-t border-border bg-muted/10 flex items-center justify-between shrink-0">
      ...
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 3. Reglas de Estilo Innegociables (Lenio Design System)

1. **Cero Iconos en el Título**: Nunca anteponer iconos en el `DialogTitle` (evitar `<GraduationCap /> Título`). El título debe ser tipografía pura (`text-base font-semibold text-foreground`).
2. **Dimensiones y Esquinas**:
   - Contenedor con `rounded-lg border border-border bg-card`.
   - Cero sombras pesadas; usar bordes nítidos `border border-border`.
3. **Sidebar Vertical (`aside`)**:
   - Ancho recomendado: `w-48` a `w-56` (`shrink-0`).
   - Fondo sutil `bg-muted/20` y separador `border-r border-border`.
   - Encabezado de sección en `text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-2 py-1`.
   - Botones de navegación:
     - **Activo**: `bg-muted text-foreground font-medium border-border`.
     - **Inactivo**: `text-muted-foreground hover:text-foreground hover:bg-muted/40 border-transparent`.
     - Esquinas `rounded-lg px-2.5 py-2`.
     - Indicador sutil de pendiente (punto ámbar `size-1.5 rounded-full bg-amber-500/80`) o check (`Check` icon) cuando aplique.
4. **Área Principal (`main`)**:
   - Padding interno estándar `p-5` o `p-6`.
   - Scroll vertical nativo `overflow-y-auto`.
   - Cabecera interna de cada tab con subtítulo `text-sm font-semibold text-foreground` y descripción `text-xs text-muted-foreground pb-2 border-b border-border`.
5. **Footer (`DialogFooter`)**:
   - Separador `border-t border-border bg-muted/10 px-6 py-3`.
   - Distribución `justify-between`: acciones secundarias o destructivas a la izquierda (ej. botón *Eliminar*), botones de acción (*Cancelar*, *Guardar cambios*) a la derecha.
   - Si una acción destructiva está deshabilitada por dependencias (ej. cursos asignados), envolver el botón en `<Tooltip>` explicando el motivo.

---

## 4. Plantilla de Implementación

```tsx
"use client"

import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { FileText, Layers, BookOpen, Trash2, Loader2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"

type TabId = "general" | "areas" | "subjects"

interface NavItem {
  id: TabId
  label: string
  shortDesc: string
  icon: React.ElementType
}

const NAV_ITEMS: NavItem[] = [
  { id: "general", label: "Información general", shortDesc: "Datos principales", icon: FileText },
  { id: "areas", label: "Áreas", shortDesc: "Áreas curriculares", icon: Layers },
  { id: "subjects", label: "Asignaturas", shortDesc: "Plan de estudios", icon: BookOpen },
]

export function ExampleSidebarDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [activeTab, setActiveTab] = useState<TabId>("general")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl w-[95vw] h-[80vh] max-h-[640px] p-0 gap-0 overflow-hidden flex flex-col border border-border bg-card">
        {/* Cabecera */}
        <DialogHeader className="px-6 py-4 border-b border-border text-left shrink-0">
          <DialogTitle className="text-base font-semibold text-foreground">
            Ajustes de la Entidad
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Configuración y parámetros asociados a esta sección.
          </DialogDescription>
        </DialogHeader>

        {/* Layout dividido */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Sidebar */}
          <aside className="w-52 shrink-0 border-r border-border bg-muted/20 p-3 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-1">
              <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Secciones
              </div>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon
                  const isActive = activeTab === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-muted text-foreground font-medium border-border"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border-transparent"
                      }`}
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{item.label}</div>
                        <div className="text-[10px] text-muted-foreground truncate">{item.shortDesc}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </aside>

          {/* Contenido principal */}
          <main className="flex-1 min-w-0 overflow-y-auto p-5">
            {activeTab === "general" && <div>Contenido General</div>}
            {activeTab === "areas" && <div>Contenido Áreas</div>}
            {activeTab === "subjects" && <div>Contenido Asignaturas</div>}
          </main>
        </div>

        {/* Footer */}
        <DialogFooter className="px-6 py-3 border-t border-border bg-muted/10 flex items-center justify-between shrink-0">
          <div>{/* Acciones secundarias o de eliminación */}</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
              Cancelar
            </Button>
            <Button size="sm" className="text-xs">
              Guardar cambios
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```
