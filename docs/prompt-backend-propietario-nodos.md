# Backend: propietario de los nodos del repositorio

## Problema
El repositorio no muestra quién es el dueño de cada carpeta o archivo. `RepositoryNodeResponse` no trae el propietario, y las carpetas que crea la app (política curricular, Galería, carpetas de año y de clase, etc.) no se distinguen de las que crea una persona.

## Qué necesitamos

1. **Propietario en cada nodo.** Agregar a `RepositoryNodeResponse` (en listados, detalle, recientes, compartidos y papelera):

```json
"owner": { "publicId": "…", "name": "Nombre Apellido", "isApp": false }
```

- `name`: nombre completo de quien creó el nodo (el usuario que lo subió o creó).
- `publicId`: id público de ese usuario.

2. **Marca de "propio de la app".** Los nodos que crea la propia aplicación (carpeta de política curricular y sus áreas/PDF, Galería, carpeta del año escolar, carpeta de cada clase y sus subcarpetas) no los creó una persona. Para esos:

```json
"owner": { "publicId": null, "name": "Lenio", "isApp": true }
```

- Se decide por `SystemKey` (los nodos con `SystemKey` son de la app) o porque los creó un proceso interno (aprovisionamiento curricular, creación de año/clase).
- No usar la palabra "sistema" en ningún texto que llegue a la interfaz: el nombre que se muestra es **Lenio**.

3. **Datos existentes.** Los nodos ya creados sin autor: si tienen `SystemKey` o están dentro de la carpeta de política curricular, marcarlos como de la app; si no, usar el usuario creador si existe. No inventar un autor cuando no hay dato (devolver `owner: null`).

4. **Permisos.** Los nodos de la app (`isApp: true`) siguen sin poderse renombrar ni eliminar como hasta ahora; esto solo agrega información de autoría.

## Cómo lo usa el frontend
- Lista y panel de detalle muestran `owner.name`; si `isApp` es true se muestra "Lenio".
- Si `owner` es null no se muestra nada (se pinta "—" en el panel de detalle).

## Al terminar
Reportar el cambio de contrato y si hizo falta una migración.
