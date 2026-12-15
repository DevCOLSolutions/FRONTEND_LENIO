# Prompt para la IA del backend: repositorio por años, compartir y recientes

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Estamos en desarrollo: **no hace falta migrar datos**. Puedes borrar las carpetas de año y de clase que ya existan (y lo que tengan dentro) o la base completa; lo importante es que lo nuevo nazca bien.

## 0. Las clases se filtran por año escolar (id), no por número de año

Bug encontrado: un workspace puede tener dos años escolares con el mismo número (por ejemplo `"2026"` cerrado y `"2026 - 2027"` activo; ambos con `yearNumber` 2026). `GET api/v1/classes?year=2026` filtra solo por el número (`c.AcademicYear == year`), así que devuelve las clases de **los dos** y el frontend no puede separarlas. Además, `ClassResponse.AcademicYearPublicId` llega **siempre `null`** en el listado, aunque la clase sí tiene `AcademicYearId`.

Corrige en `GetWorkspaceClassesQuery` / `ClassesController.GetWorkspaceClasses`:

- Llena `AcademicYearPublicId` en cada `ClassResponse` del listado (y del detalle, si tampoco viene).
- Acepta el parámetro `academicYearPublicId` y filtra por `c.AcademicYearId`. Si no se envía, usa el **año escolar activo del workspace** (por id), no el número. Deja `year` solo por compatibilidad.
- Pruebas: dos años con el mismo número y una clase en cada uno → cada `academicYearPublicId` devuelve solo la suya; sin parámetro devuelve las del año activo; el listado trae `academicYearPublicId` lleno.

Esto afecta también a la sección 1: **la carpeta del año se identifica por el id del año escolar, no por su número**. Nómbrala con el `Name` del año escolar (`"2026 - 2027"`, `"2026"`), guarda el id/`systemKey` para encontrarla y, si dos años tuvieran el mismo nombre, añade un sufijo como ya haces con las carpetas de clase. Así no se mezclan.

## 1. El repositorio se organiza por años escolares

Regla: todo lo que se sube al workspace vive dentro del **año escolar** al que pertenece. Estructura:

```
2026 - 2027               ← carpeta del año escolar (se crea al crear el año; lleva su nombre)
└── Clases
    └── Ciencias Naturales 6°
        └── Compartido con estudiantes
```

Hoy `CreateAcademicYearCommand` no crea nada y `CreateClassCommand` (paso 6 y 7) crea de forma perezosa una carpeta llamada solo `2026` en la raíz con la clase directamente adentro. Cambia así:

- **Al crear un año escolar** (`CreateAcademicYearCommand`): crear en la raíz la carpeta con el nombre del año escolar (`"2026 - 2027"`) y dentro la subcarpeta `"Clases"`. Si ya existen (mismo nombre, mismo padre, no eliminadas) reutilízalas: debe ser idempotente.
- **Ambas son carpetas del sistema**: no se pueden renombrar, mover ni mandar a la papelera. Responde 403 `Repository.SystemFolderProtected` (el mismo error que ya usa la galería). Reutiliza el mecanismo que ya existe para la galería y para las carpetas de clase (`ClassSystemFolderGuard`); no inventes otro.
- **`RepositoryNodeResponse` debe exponer `systemKey`** (el frontend lo pidió antes y no llegó). Valores: `"academic-year"`, `"classes"`, `"gallery"` y los que ya existan; `null` en carpetas normales.
- **Al crear una clase**: la carpeta de la clase se crea en `Año > Clases > {nombre}` según el año escolar de la clase (`AcademicYearId`). Si la carpeta del año o `Clases` no existen (años creados antes de este cambio), créalas ahí mismo. Sigue creando `Compartido con estudiantes` dentro.
- **Archivar, restaurar y eliminar clases** (`DeleteClassCommand`, `UnarchiveClassCommand`, `CloseAcademicPeriod`): revisa que sigan funcionando con la nueva ruta. Hoy asumen la carpeta del año como padre directo; ahora el padre es `Clases`.
- **Eliminar un año escolar** (si existe ese comando): no debe dejar la carpeta del año huérfana; sigue la regla que ya uses para los demás datos del año.
- Pruebas de dominio/aplicación: crear año → existen la carpeta del año y `Clases` dentro; crear dos clases del mismo año → comparten padre; crear clase de otro año → va a la carpeta de ese año; intentar renombrar/eliminar las carpetas del sistema → 403.

## 2. Compartir archivos y carpetas

Alcance: solo lectura, con **miembros del workspace y también con correos externos** (personas sin cuenta o que no están en el workspace).

Modelo nuevo `RepositoryShare`: nodo, quién compartió, fecha y el destinatario, que es **o bien un usuario existente o bien un correo pendiente** (`RecipientEmail` normalizado en minúsculas, `RecipientUserId` nulo hasta que se resuelva). Compartir una carpeta da acceso de lectura a todo lo que contiene. Quien no es dueño ni tiene un share no ve el nodo ni puede descargarlo.

Para el correo externo **reutiliza la infraestructura de invitaciones y de envío de correo que ya exista** (invitaciones a workspace, plantillas de correo, cola de envío); no montes otra. El correo dice quién compartió, el nombre del archivo o carpeta y un botón que lleva a `{frontendBaseUrl}/w/{workspaceNanoId}/repository/shared` (si no tiene cuenta, primero a registrarse con ese correo). Si no existe esa infraestructura, déjalo documentado y guarda el share igual como pendiente.

Rutas (bajo `api/v1/repository`, con el `X-Workspace-Id` de siempre):

- `POST nodes/{nodeId}/shares` con `{ "email": "..." }`: comparte con ese correo. Solo el dueño del nodo o Owner/Admin. Si el correo pertenece a un usuario con cuenta, el share queda activo de inmediato; si no, queda **pendiente** y se envía el correo. En cuanto alguien se registra o inicia sesión con ese correo, sus shares pendientes se resuelven solos. Es idempotente (compartir dos veces con el mismo correo responde 200 sin duplicar). 400 si el correo es inválido o es el del propio usuario. Responde el share con `status: "active" | "pending"`.
- `POST nodes/{nodeId}/share-link`: crea (o devuelve, idempotente) un enlace compartible y responde `{ "url": "...", "token": "..." }`. El enlace lleva a `{frontendBaseUrl}/w/{workspaceNanoId}/repository/shared/{token}`. Quien lo abre debe iniciar sesión (o registrarse); al abrirlo recibe un share de lectura sobre el nodo. Se canjea con `POST share-links/{token}/accept`, que responde el nodo compartido. Permite revocarlo (ver abajo).
- `GET shared-with-me?page&pageSize`: nodos que otros compartieron conmigo (no los míos), con `sharedBy` (nombre y publicId) y `sharedAtUtc`. Mismo formato de nodo que `GET nodes` más esos dos campos. Excluye los de la papelera. Ojo: un usuario externo no es miembro del workspace, así que esta consulta y la descarga de lo compartido deben funcionar con un share aunque no tenga membresía; revisa cómo resuelve hoy el `X-Workspace-Id` el acceso y limita al externo **solo** a lo compartido (nunca al resto del repositorio).
- `GET nodes/{nodeId}/shares`: quién tiene acceso (usuarios y correos pendientes) para mostrarlo en el menú.
- `DELETE nodes/{nodeId}/shares/{shareId}`: deja de compartir (dueño o Owner/Admin). `DELETE nodes/{nodeId}/share-link` revoca el enlace.

Pruebas: compartir con miembro, con usuario de otro workspace y con correo sin cuenta (queda pendiente y se resuelve al registrarse); idempotencia; `shared-with-me` solo trae lo de otros; el receptor lista y descarga lo compartido pero no lo mueve ni elimina (403); un externo no accede a nada más del workspace; carpeta compartida da acceso a sus hijos; enlace revocado deja de funcionar.

## 3. Recientes

Registrar qué abre cada usuario, **archivos y carpetas**.

- `POST nodes/{nodeId}/opened`: registra que el usuario actual abrió el nodo (upsert con `lastOpenedAtUtc`, una fila por usuario y nodo). Responde 204. Debe poder llamarse sobre cualquier nodo al que el usuario tenga acceso (suyo o compartido).
- `GET recent?limit=10` (máximo 50): los nodos que ese usuario abrió, del más reciente al más antiguo, sin los de la papelera ni los que ya no ve. Mismo formato de nodo que `GET nodes` más `lastOpenedAtUtc`.
- Cuando un nodo va a la papelera o se elimina, deja de salir en recientes.
- Pruebas: abrir dos nodos y comprobar el orden; abrir el mismo dos veces no duplica; el límite se respeta; cada usuario solo ve lo suyo.

## Al terminar

Responde con: rutas finales y sus cuerpos de respuesta tal como quedaron, los códigos de error nuevos, y el resultado de las pruebas. Recuerda que hay que reiniciar `Lenio.Api` para que las rutas existan.
