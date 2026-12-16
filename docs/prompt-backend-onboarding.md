# Prompt para Gemini: backend del nuevo onboarding de Lenio

Contexto: el frontend (Next.js) rediseña el onboarding. Antes de programar, **revisa qué de esto ya existe** en el backend (`C:\Users\cetit\Desktop\Lenio\backend`) y reutilízalo; al terminar, reporta qué encontraste, qué creaste y qué endpoints quedaron. Respeta Clean Architecture, el formato `{data}` de respuestas, FluentValidation, migraciones y la forma en que ya manejas errores (`Auth.*`, etc.). Todo texto de error en español neutro.

## Reglas de producto (ya decididas)
- Un usuario puede tener un espacio **personal** y/o crear uno **institucional** con **periodo de prueba**. El personal es el camino principal.
- **A un espacio institucional solo se entra mediante un enlace de invitación creado desde ese mismo espacio.** No existe "buscar mi colegio" ni unirse por código.
- Quien crea un espacio institucional queda como **propietario**. Los demás roles se definirán después: no inventes roles nuevos.
- Del usuario nos importan las **áreas que acompaña**. **No** se guarda grado ni nivel por usuario (eso se conoce por las clases).
- El estado de onboarding es **por espacio** y lo calcula el servidor (fuente única de verdad).
- No hay datos escritos a mano: las áreas salen del catálogo existente (`GET /curriculum/available-areas`).

## Parte 1. Verificar lo existente (no reescribir)
1. `POST /auth/complete-onboarding` (nombre, apellido, país): crea el espacio personal y marca `isOnboarded`. Confirma que sigue igual.
2. Creación de espacio institucional con periodo de prueba (`POST /workspaces` con tipo institucional y la lógica de pruebas por plan): confirma que (a) la persona queda como **propietario**, (b) arranca el periodo de prueba y devuelve su fecha de fin, (c) puede crearse aunque ya tenga uno personal. Si algo falta, impleméntalo.
3. Invitaciones (`WorkspaceInvitation`): confirma que existe generar un **enlace** de invitación desde el espacio institucional y aceptarlo. Confirma además este caso: una persona **sin cuenta** abre el enlace, se registra con el código por correo, pasa por el onboarding y **al terminar queda dentro del espacio institucional** (no solo con su personal). Si no está cubierto, impleméntalo: el token de invitación debe sobrevivir al registro. Aceptar una invitación no debe obligar a la persona a crear un espacio institucional propio.

## Parte 2. Áreas del usuario
- Guardar en el usuario la lista `teachingAreaCodes` (códigos del catálogo de áreas).
- Aceptarla como campo **opcional** en `POST /auth/complete-onboarding` (`teachingAreaCodes?: string[]`) y también editable con `PUT /auth/me`. Validar que cada código exista en el catálogo del país.
- Exponerla en `GET /auth/me` y en `/auth/bootstrap`.

## Parte 3. Estado de onboarding por espacio
`GET /workspaces/{workspaceId}/onboarding` (requiere ser miembro) devuelve:

```json
{
  "items": [
    { "key": "profile",        "done": true  },
    { "key": "workspaceSetup", "done": true  },
    { "key": "firstClass",     "done": false },
    { "key": "exploreAi",      "done": false },
    { "key": "firstResource",  "done": false }
  ],
  "completed": 2,
  "total": 5,
  "dismissed": false
}
```

- Los ítems se **calculan** a partir de datos reales, no de banderas manuales:
  - `profile`: el usuario tiene nombre y apellido.
  - `workspaceSetup`: el espacio tiene lo mínimo para funcionar (define el criterio con lo que ya existe: p. ej. año escolar o áreas provisionadas; documéntalo en tu reporte).
  - `firstClass`: existe al menos una clase en el espacio.
  - `exploreAi`: la persona usó la IA de Lenio al menos una vez en ese espacio (ver Parte 4).
  - `firstResource`: existe al menos un archivo o recurso en el repositorio del espacio.
- `dismissed` es **por usuario y por espacio**.
- `POST /workspaces/{workspaceId}/onboarding/dismiss` y `POST .../onboarding/reopen` para ocultar/mostrar la tarjeta.
- Para espacios institucionales, `profile` y los demás ítems se calculan sobre ese espacio; un docente con personal configurado puede entrar a una institución con el estado vacío.
- Opcional si es barato: incluir un resumen (`completed`, `total`, `dismissed`) del espacio activo en `/auth/bootstrap` para evitar una llamada más al arrancar.

## Parte 4. Eventos de activación
- Registrar en servidor el **primer uso de la IA de Lenio** por usuario y espacio (el evento se crea la primera vez que se envía un mensaje o se ejecuta una acción de IA). Si la IA aún no existe en el backend, deja la tabla/servicio listo y un método `MarkAiExplored(userId, workspaceId)` para conectarlo luego, y avísame en el reporte.
- Los demás ítems no requieren eventos: se derivan de los datos.

## Parte 5. Ayudas de primera vez
- `GET /auth/hints` → `{ "seen": ["repository", "lab", "ai", "classes"] }`
- `PUT /auth/hints/{key}` marca una ayuda como vista (idempotente). Claves permitidas: `repository`, `lab`, `ai`, `classes`; cualquier otra devuelve error de validación.
- Son por usuario (no por espacio).

## Entregables y reporte
1. Migraciones aplicadas.
2. Lista de endpoints finales con ejemplos de request/response.
3. Qué de la Parte 1 ya existía y qué cambiaste.
4. Criterio exacto de `workspaceSetup`.
5. Pruebas de los cálculos de ítems y del caso de invitación con persona nueva.
6. Cualquier decisión que hayas tomado por tu cuenta.
