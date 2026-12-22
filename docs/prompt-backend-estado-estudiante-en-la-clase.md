# Backend: la lista de una clase debe decir si el estudiante está activo

## Dónde trabajar
Sobre la rama `feat/trasladar-estudiantes-entre-clases`, para subir las dos cosas juntas.

Ya verificado: el frontend envía `isActive` y `UpdateStudent` lo guarda. Solo falta devolverlo en la lista.

## Problema
En Estudiantes (dentro de una clase) se puede marcar a alguien como inactivo al editar sus datos
(`UpdateStudent`, campo `IsActive` del estudiante). La lista de la clase
(`GetClassStudentsQuery`) no devuelve ese campo: solo devuelve el estado de la matrícula en la clase
(`e.Status`). Por eso la columna y el filtro de estado del frontend no pueden ver a los inactivos, y al
volver a abrir la edición el interruptor aparece encendido.

## Qué hacer
1. En `ClassEnrollmentResponse` (`Features/Classes/Common/ClassResponses.cs`) agregar `bool IsActive`.
2. Llenarlo con `e.Student.IsActive` en `GetClassStudentsQuery` y en cualquier otro lugar que construya
   ese registro.
3. No cambiar el significado de `Status` (sigue siendo el de la matrícula en la clase).
4. Confirmar que guardar `IsActive = false` con `UpdateStudent` queda persistido (revisar que
   `Student.Update` lo aplique).
5. Prueba: un estudiante inactivo aparece en la lista de la clase con `isActive: false`.

No hay usuarios ni datos reales todavía: no hace falta migrar datos ni mantener compatibilidad.
No se necesita migración de base de datos si el campo ya existe.
