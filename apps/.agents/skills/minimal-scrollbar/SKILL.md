---
name: minimal-scrollbar
description: Guía y estándar para scrollbars verticales minimalistas y sutiles en la aplicación Lenio.
---

# Minimalist Scrollbar Skill

Esta guía establece el estándar de scrollbars verticales minimalistas y sutiles para todos los contenedores con desplazamiento (`overflow-y-auto`, etc.) en la plataforma Lenio.

## 1. Comportamiento Global

La aplicación tiene predefinido un scrollbar sutil de 5px en `apps/web/app/global.css`:

```css
/* Scrollbar minimalista predefinido para toda la aplicación con tokens shadcn */
* {
    scrollbar-width: thin;
    scrollbar-color: hsl(var(--border)) transparent;
}

::-webkit-scrollbar {
    width: 5px;
    height: 5px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: hsl(var(--border));
    border-radius: 9999px;
    transition: background 0.2s ease;
}

::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--muted-foreground) / 0.5);
}

::-webkit-scrollbar-corner {
    background: transparent;
}
```

## 2. Buenas Prácticas en Componentes

- **Ancho del scrollbar**: 5px (delgado, discreto, no invade el layout).
- **Track**: `transparent` para integrarse con cualquier fondo (modo claro u oscuro).
- **Thumb**: Radio completamente redondeado (`border-radius: 9999px`) con opacidad baja en reposo y respuesta al `:hover`.
- **Clases en Contenedores**: Usar `overflow-y-auto` directamente sin preocuparse por scrollbars toscos por defecto del sistema operativo.
