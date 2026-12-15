# Prompt para backend: validar los íconos de clases y espacios

## Contexto

El frontend dejó de usar una sola lista de íconos. Ahora:

- **Clases** se identifican con un **emoji** (ids `emoji-<hex>`, por ejemplo `emoji-1f4d0` = 📐).
- **Espacios de trabajo** se identifican con un **ícono de línea** (ids `lucide-<nombre>`, por ejemplo `lucide-briefcase`).

El campo `IconId` (string, máx. 50) ya existe en clases y espacios, pero hoy el backend solo valida la longitud: cualquiera puede mandar texto libre, un emoji que no está en la lista o un id del tipo equivocado. Hay que validarlo contra una lista cerrada.

La lista completa está en `docs/iconos-catalogo.json` (generada desde el frontend):

```json
{
  "classIconIds": ["emoji-1f522", "..."],        // emojis permitidos para CLASES
  "workspaceIconIds": ["lucide-briefcase", "..."], // íconos permitidos para ESPACIOS
  "legacyIconIds": ["briefcase", "emoji-school", "..."] // ids antiguos que ya existen guardados
}
```

## Qué hay que hacer

1. **Catálogos estáticos en la capa Application** (por ejemplo `IconCatalog` con dos `HashSet<string>` de comparación ordinal, uno de clases y otro de espacios), cargados desde ese JSON o copiados como constantes. Tiene que ser la única fuente de verdad en el backend.
2. **Validar en FluentValidation**, en los comandos que reciben `IconId`:
   - `CreateClassCommand` y `UpdateClassCommand`: `IconId` debe ser `null`/vacío o estar en `classIconIds`.
   - `CreateWorkspaceCommand` y `UpdateWorkspaceCommand`: `IconId` debe ser `null`/vacío o estar en `workspaceIconIds`.
   - Cualquier otro comando que cree clases o espacios por otra ruta (onboarding, duplicar clase, importar, aceptar invitación, etc.): hay que revisarlos todos, no solo los controladores.
   - Error: 400 con un código estable, por ejemplo `Icon.Invalid`, y mensaje claro. Sin revelar la lista.
3. **Compatibilidad con lo ya guardado (sin migración):**
   - Los registros existentes tienen ids antiguos (`legacyIconIds`: `briefcase`, `book`, `emoji-school`, etc.). **No se migran ni se rechazan al leer.**
   - Para no romper ediciones: en `Update*`, si el `IconId` recibido es **igual al que ya tiene guardado** el registro, se acepta aunque sea antiguo. Un id antiguo nuevo (distinto al guardado) se rechaza.
   - Los favoritos copian el `IconId` de la clase (`FavoriteCommands.cs`, `Icon: cls.IconId ?? cls.Icon`): no necesitan validación propia, pero confirma que no aceptan un icono libre.
4. **Normalización:** comparar el id exacto (ordinal, sensible a mayúsculas); no hacer `Trim` implícito ni aceptar mayúsculas. Un id con espacios, mayúsculas o caracteres extra se rechaza.
5. **No aceptar emojis en crudo** (`📐`). Solo ids. Evita problemas de normalización Unicode (el mismo emoji con y sin selector de variación U+FE0F), de homoglifos y de tamaño.
6. **Pruebas:**
   - Crear/actualizar clase con un id de emoji válido, uno de espacio (rechazado), uno inventado (rechazado), vacío/nulo (aceptado) y un emoji en crudo (rechazado).
   - Lo mismo para espacios con ids `lucide-*`.
   - Actualizar un registro que tiene un id antiguo conservándolo (aceptado) y cambiándolo por otro antiguo (rechazado).
   - Una prueba que verifique que cada id del JSON cumple el largo máximo (50).
7. **Mantenimiento:** cuando el frontend agregue íconos, regenerar `iconos-catalogo.json` y actualizar el catálogo del backend; idealmente un test que compare ambos para que no se desincronicen.

## Qué no hay que hacer

- No guardar el emoji ni el nombre del ícono: solo el id.
- No devolver la lista completa por API (el frontend ya la tiene).
- No bloquear la lectura de clases o espacios con ids antiguos.
