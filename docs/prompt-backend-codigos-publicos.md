# Prompt para el backend: código público corto de 10 caracteres hexadecimales

## Contexto

En Lenio cada recurso tiene dos identificadores:

- Un GUID como clave primaria (identidad real, no cambia). **No se toca.**
- Un código público (`PublicId`) que se usa en URLs y en la interfaz. Hoy son 12 caracteres en base36 (`0-9a-z`), por ejemplo `rkpylfppupe2`.

Quiero acortarlo. Decisiones ya tomadas:

- **Formato nuevo:** 10 caracteres hexadecimales en minúsculas (`0-9`, `a-f`), estilo hash corto de Git. Ejemplo: `a3f9c21e5b`.
- **Igual en la interfaz y en las URLs.** Sin guion, sin mayúsculas.
- **Entrada del usuario:** se normaliza con `Trim()` y minúsculas. No hay reglas de confusión de caracteres (0/O, 1/I/L) porque el hex no las necesita.
- **Unicidad:** **global por tipo de recurso** (por tabla), igual que hoy. Es decir, se conserva el índice UNIQUE global que ya existe. **No** se cambia a unicidad por workspace ni se crean índices compuestos: no hace falta migración de índices.
- **Reintento automático** si hay colisión al insertar (error `23505` de PostgreSQL sobre el índice del código público).
- **Los códigos viejos de 12 caracteres siguen siendo válidos para siempre.** No se regeneran ni se migran. Viven en la misma columna con el mismo UNIQUE, así que un código nuevo nunca puede repetir uno viejo (la base de datos lo rechaza y se reintenta).
- **Estos recursos conservan el código largo actual (12 caracteres, base36)** porque funcionan como credenciales y 40 bits no basta para adivinarlos: `RepositoryShareLink`, `WorkspaceInvitation`, `Workspace`, `LenioUser` y `UserEmail`. Si encuentras otra entidad cuyo código se use para autorizar acceso (por ejemplo enlaces o tokens), inclúyela en esta lista y avísame en el informe.

Stack: backend .NET 10, arquitectura hexagonal, vertical slicing, MediatR/CQRS, DDD, EF Core, PostgreSQL.

## Estado actual (ya revisado en el repo)

- Generador propio en `src/Lenio.Domain/Common/PublicId.cs`: 12 caracteres base36 con `RandomNumberGenerator` y sesgo de módulo (`byte % 36`).
- Se asigna en el constructor de `PublicEntity` (`PublicId.New()` por defecto) y en otras entidades con `PublicId` propio. Hay unas 67 llamadas a `PublicId.New/Create` en el dominio. La propiedad es `init`.
- `LenioDbContext.OnModelCreating` (líneas ~145–160) aplica por convención a toda `IPublicEntity`: `HasMaxLength(50)` e índice `HasIndex(PublicId).IsUnique()`. Varias entidades lo repiten con `HasMaxLength(21)` e índice único.
- No existe reintento ante colisión.
- Los tests están en `tests/Lenio.Domain.Tests`, `Lenio.Application.Tests`, `Lenio.Infrastructure.Tests` y `Lenio.Api.Tests`. El repo **no** tiene Testcontainers todavía.

## Tarea

Implementa por fases. Al terminar cada fase compila y corre las pruebas.

### Fase 1: `PublicId` (dominio)

- `PublicId.New()` genera **10 caracteres hex minúsculos**: 5 bytes de `RandomNumberGenerator` convertidos a hex y a minúsculas. Sin sesgo.
- Conserva la generación larga actual (12 caracteres base36) con un nombre explícito, por ejemplo `PublicId.NewLong()`, para los recursos que mantienen el código largo.
- Normalización: `Trim()` y `ToLowerInvariant()`. Mantén el value object sin dependencias de infraestructura.
- Validación de formato: un código es válido si cumple `^[0-9a-f]{10}$` (nuevo) o `^[0-9a-z]{12}$` (viejo y largo). Cualquier otro formato se rechaza con un error de validación claro, no con un 500.
- La entidad debe poder reasignar su código ante una colisión: cambia `init` por `private set` (o añade `RegeneratePublicId()`) en `PublicEntity`. Haz lo mismo en las entidades con `PublicId` propio que se creen con `PublicId.New()`.
- Las entidades que conservan el código largo (lista arriba) deben llamar a `PublicId.NewLong()` explícitamente.

### Fase 2: reintento ante colisión (sin ensuciar los handlers)

- Crea un `IPipelineBehavior` de MediatR para **comandos** que:
  1. Ejecuta el handler.
  2. Si guarda y falla con `DbUpdateException` cuya causa es una violación de unicidad (SQLSTATE `23505`) **sobre un índice del código público**, limpia el `ChangeTracker`, regenera el código de las entidades nuevas y vuelve a ejecutar el comando.
  3. Máximo 3 intentos. Después propaga el error.
  4. No reintenta ningún otro tipo de error ni otras violaciones de unicidad (por ejemplo, nombres duplicados).
- Mantén `Lenio.Application` libre de referencias a Npgsql: define una abstracción (por ejemplo `IUniqueViolationDetector`) con la implementación en `Lenio.Infrastructure`.
- **Revisa todos los handlers que crean entidades** y marca los que hacen efectos externos antes de guardar (subir archivos al almacenamiento, enviar correos, llamar a servicios externos). Para esos, o mueve el efecto para después del guardado, o excluye el comando del reintento con un atributo o interfaz marcadora (por ejemplo `INoPublicIdRetry`). **Lista en el informe cuáles encontraste y qué hiciste.**

### Fase 3: entrada de rutas y consultas

- Normaliza a minúsculas los códigos recibidos en rutas, query strings y cuerpos, en un solo punto: un binder o `ParameterTransformer` global, o validadores en las consultas. Los códigos de 12 caracteres viejos pasan sin cambios.
- Confirma que las consultas comparan el código ya normalizado.
- Un código con formato inválido devuelve 400 (o 404, como lo haga hoy el resto de la API), no 500.

### Fase 4: base de datos

- **No se crean índices nuevos.** Confirma que `HasMaxLength` (50 o 21) acepta 10 y 12 caracteres.
- Si EF genera una migración vacía o sin cambios de esquema, no la añadas.
- Si encuentras tablas con un `PublicId` sin índice UNIQUE, repórtalo en el informe sin cambiarlo.

### Fase 5: pruebas

- **Domain.Tests:**
  - Largo 10 y solo `[0-9a-f]`.
  - Distribución uniforme (sin sesgo).
  - Normalización con espacios y mayúsculas.
  - Aceptación de códigos de 12 caracteres viejos.
  - Rechazo de formatos inválidos.
  - `NewLong()` sigue generando 12 base36.
- **Application.Tests:** el behavior reintenta ante `23505` en el índice del código, se detiene a los 3 intentos, no reintenta otros errores y no se activa en los comandos marcados como excluidos.
- **Infrastructure.Tests con Testcontainers (añade el paquete):**
  - Una colisión forzada se resuelve por reintento.
  - Un código nuevo no puede repetir uno viejo.
  - Las consultas funcionan con códigos de 10 y de 12 caracteres.
- **Api.Tests:** las rutas aceptan mayúsculas y los códigos viejos, y rechazan formatos inválidos.

## Qué no hacer

- No cambies la clave primaria GUID.
- No regeneres ni migres los códigos existentes.
- No cambies la unicidad a por workspace ni crees índices compuestos.
- No cambies el formato de `Workspace`, `WorkspaceInvitation`, `RepositoryShareLink`, `LenioUser` ni `UserEmail`.
- No agregues comentarios ni documentación fuera de lo necesario.

## Informe final (devuélvemelo así)

1. Archivos modificados y creados, por fase.
2. Handlers con efectos externos que encontraste y qué hiciste con cada uno.
3. Entidades que quedaron con código largo (la lista de arriba más las que añadiste).
4. Si hubo cambios de esquema o migración (se espera que no).
5. Resultado de las pruebas por proyecto (Domain, Application, Infrastructure, Api).
6. Tablas con `PublicId` sin UNIQUE, si las hay.
7. Si hace falta reiniciar `Lenio.Api`.
