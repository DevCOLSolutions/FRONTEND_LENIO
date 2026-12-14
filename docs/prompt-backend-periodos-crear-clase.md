# Prompt para el backend: periodos al crear una clase

Contexto: el modal "Crear clase" del frontend ahora tiene un paso **Periodos** donde el docente escribe los periodos que considera (nombre, porcentaje, fechas opcionales). Esos periodos viajan en `POST /classes` dentro de `periods`. Hoy el backend los acepta, pero valida poco y, cuando no llegan, inventa valores. Hay que endurecerlo.

Trabaja en `C:\Users\cetit\Desktop\Lenio\backend`. Lee primero el `AGENTS.md` del backend (migraciones EF, PublicIds en base36 minúsculas).

## Lo que envía el frontend

```json
{
  "structureType": "custom",
  "periods": [
    { "name": "Primer periodo", "periodNumber": 1, "weightPercentage": 50, "startDate": "2026-02-01", "endDate": "2026-06-15" },
    { "name": "Segundo periodo", "periodNumber": 2, "weightPercentage": 50, "startDate": null, "endDate": null }
  ]
}
```

- `periods` siempre trae al menos 1 elemento, con nombres no vacíos y pesos > 0 que suman 100 (el frontend ya lo valida, pero el backend no puede confiar en eso).
- `periodNumber` es consecutivo desde 1, en el orden en que el docente los puso.
- Las fechas son opcionales (`yyyy-MM-dd` o `null`).
- No se envían valores por defecto: todo lo que llega lo escribió el docente.

## Lo que encontré en el backend (leído, sin modificar)

Archivo: `src/Lenio.Application/Features/Classes/Commands/CreateClass/CreateClassCommand.cs`

1. **El validador es débil.** Para cada periodo solo exige `Name` no vacío y `WeightPercentage` entre 0 y 100. No valida:
   - que haya al menos un periodo cuando `Periods` viene informado;
   - que la suma de `WeightPercentage` sea 100;
   - que `PeriodNumber` sea único y > 0 (en `ConfigureClassGradingSetupCommand` sí se exige > 0, aquí no);
   - que `StartDate <= EndDate`;
   - que las fechas queden dentro del año lectivo (`AcademicYear.StartDate/EndDate`);
   - que los periodos no se solapen entre sí cuando traen fechas.
2. **Valores quemados que contradicen la regla "cero hardcoding" del proyecto:**
   - `structureType` cae a `"four_periods"` cuando llega vacío.
   - Si no llegan periodos, el handler aplica una plantilla o, en su defecto, **crea "Periodo 1..4" al 25 %** cada uno.
   - Si todos los pesos llegan en 0, los reparte en partes iguales; si llega un solo periodo con peso 0, lo pone en 100. Son correcciones silenciosas que ocultan errores del cliente.
3. `ConfigureClassGradingSetupCommand` valida periodos distinto (exige `PeriodNumber > 0`) y solo calcula `isFullyConfigured` con la suma ≈ 100. Las reglas de periodos deben ser **las mismas** en ambos comandos.
4. En `CreateClass` también se crean categorías de evaluación y niveles de desempeño por defecto en el servidor cuando faltan (el frontend hoy los manda, pero el servidor tiene sus propios valores quemados). Lo dejamos anotado: el siguiente paso del producto es un asistente para definir toda la estructura de notas, y ahí se decidirá qué hacer con esos defaults. **No los toques en esta tarea.**

## Qué hay que hacer

1. **Regla compartida de periodos.** Crea un único validador reutilizable (por ejemplo un `AcademicPeriodsValidator` o una regla `.SetValidator(...)`) y úsalo en `CreateClassCommand` y en `ConfigureClassGradingSetupCommand`. Debe exigir:
   - al menos 1 periodo;
   - `Name` no vacío (con trim) y longitud máxima coherente con la columna;
   - `PeriodNumber` > 0 y único dentro de la lista;
   - `WeightPercentage` > 0 y ≤ 100 (un periodo con 0 % no aporta nada: rechazarlo);
   - suma de pesos = 100 con tolerancia de 0.01;
   - si hay `StartDate` y `EndDate`, `StartDate <= EndDate`;
   - si hay fechas, que no se solapen con las de otro periodo.
2. **Fechas dentro del año lectivo.** En el handler, ya con el `AcademicYear` resuelto, rechaza periodos cuyas fechas queden fuera del rango del año. Devuelve error de validación (400) con código y mensaje claros.
3. **Quita los valores inventados al crear.**
   - Elimina el default `"four_periods"`. Si `StructureType` viene vacío, guarda `"custom"` cuando hay periodos enviados.
   - **Decide y documenta** qué pasa si `Periods` es `null` o vacío. Recomendación: exigirlos (error `Class.PeriodsRequired`) y eliminar el fallback "Periodo 1..4 al 25 %". Si se quiere conservar la compatibilidad con clientes antiguos, que el fallback solo aplique cuando exista una plantilla de sistema de calificación configurada por el espacio de trabajo (`GradingTemplateId` o plantilla por defecto del workspace) y **nunca** con nombres/pesos quemados en código.
   - Elimina el reparto automático silencioso de pesos (todos en 0 → partes iguales; un periodo con 0 → 100). Con la validación nueva esos casos son errores, no se corrigen solos.
4. **Errores consistentes.** Usa el mismo mecanismo de errores que ya usa `Class.DuplicateCourseIdentifier` (código + mensaje en español). Sugeridos: `Class.PeriodsRequired`, `Class.PeriodsWeightMustSum100`, `Class.PeriodNumberDuplicated`, `Class.PeriodDatesInvalid`, `Class.PeriodDatesOutsideAcademicYear`, `Class.PeriodDatesOverlap`. Incluye en el mensaje el dato útil (por ejemplo la suma recibida) para que el frontend pueda mostrarlo.
5. **Respuesta.** La respuesta de creación ya incluye periodos; verifica que devuelva `id` (PublicId), `name`, `periodNumber`, `weightPercentage`, `startDate`, `endDate`, `isClosed`, ordenados por `periodNumber`.
6. **Persistencia.** Si cambias entidades o mapeos, genera y aplica la migración EF (`dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`) según el `AGENTS.md` del backend. Si solo tocas validación y handlers, no hace falta migración.

## Pruebas a agregar

- Crear clase con periodos válidos (2 periodos 50/50, con y sin fechas) → 201 y respuesta con los periodos.
- Suma ≠ 100 → 400 `Class.PeriodsWeightMustSum100`.
- Lista vacía o `null` → comportamiento decidido en el punto 3, cubierto por test.
- `PeriodNumber` repetido, peso 0, nombre vacío, `StartDate > EndDate` → 400.
- Fechas fuera del año lectivo y periodos solapados → 400.
- `ConfigureClassGradingSetup` aplica exactamente las mismas reglas (mismos casos).
- Regresión: ya no aparece `"four_periods"` ni "Periodo 1..4" en ningún camino.

## Al terminar, avísame

- Qué decidiste para el caso "sin periodos" y por qué.
- Los códigos de error finales (nombre y mensaje), para mapearlos en el frontend.
- Si hubo migración o no.
