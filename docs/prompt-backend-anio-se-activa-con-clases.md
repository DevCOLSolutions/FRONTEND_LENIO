# Prompt para el backend: el año escolar nace en planeación y se activa con su primera clase

Contexto: hoy un año escolar se crea activo si el cliente lo pide (`SetAsActive`), y al hacerlo el servidor **cierra a la fuerza** el año que estaba activo. Eso cambia. El producto define así el ciclo de vida:

1. **Un año escolar siempre nace en Planeación.** Nunca nace activo y nunca cierra ni toca otro año.
2. **Se activa solo cuando recibe su primera clase**, siempre que el espacio no tenga ya otro año activo.
3. **Iniciar un año a mano** (la acción «Iniciar año escolar») exige que tenga al menos una clase y que no haya otro año activo. Ya no cierra el activo en silencio.

La regla de negocio «solo un año activo a la vez» se mantiene.

## Qué hay que cambiar

### 1. `CreateAcademicYearCommand`
- El año se crea **siempre** con `AcademicYearStatus.Planning`, aunque `SetAsActive` sea `true`. Conserva el parámetro por compatibilidad con clientes viejos, pero ignóralo (déjalo documentado como obsoleto).
- Quita el bloque que cierra los años activos (`ay.Close()`) y el `workspace.SetActiveAcademicYear(...)` de la creación.
- Todo lo demás (carpetas del repositorio, festivos, caché) queda igual.
- El onboarding crea su año por este mismo comando: queda también en Planeación.

### 2. `CreateClassCommand`
- Después de guardar la clase, si el año de la clase está en **Planeación** y el espacio **no tiene ningún año activo**: pasa ese año a **Activo** (`Activate()`), llama a `workspace.SetActiveAcademicYear(year.Id, year.StartDate.Year)` e invalida la caché de membresía igual que lo hace `ChangeAcademicYearStatus`. Todo en la misma transacción que la clase.
- Si ya hay otro año activo, no cambia nada: la clase se crea en el año de planeación y el año sigue en Planeación.
- Si no llega año (`AcademicYearPublicId` ni `AcademicYear`) y no hay año activo, se mantiene el error actual `AcademicYear.NoActive`: el cliente siempre manda el año.
- La misma regla debe cumplirse cuando la clase la crea la IA (`ClassCreationAndQuestionnaireTools`). Si esa herramienta no pasa por `CreateClassCommand`, reutiliza una función compartida (por ejemplo `AcademicYear.ActivateIfFirstClass(...)` o un servicio de dominio) y no dupliques la lógica.

### 3. `ChangeAcademicYearStatusCommand` y `SetActiveAcademicYearCommand` (acción «Iniciar año escolar»)
Al pasar un año a **Activo**:
- Si el año **no tiene clases** (sin contar las eliminadas): error de validación `AcademicYear.NoClasses`, mensaje «Agrega clases para iniciar el año escolar.»
- Si **ya hay otro año activo**: error de conflicto `AcademicYear.AnotherActive`, mensaje «Ya hay un año activo: {nombre}. Ciérralo o regrésalo a planeación para iniciar este.» **No lo cierres en silencio.**
- Si se cumple todo: se activa como hoy.

### 4. Datos existentes
No hay migración. Los años que hoy están activos siguen activos.

## Pruebas a agregar
- Crear un año (con `SetAsActive = true` y con `false`) lo deja en Planeación y no cambia el año activo.
- Crear la primera clase en un año en Planeación, sin año activo en el espacio, lo activa y lo deja como año activo del espacio.
- Crear una clase en un año en Planeación con otro año activo no lo activa.
- Crear una segunda clase en un año ya activo no cambia nada.
- Iniciar un año sin clases devuelve `AcademicYear.NoClasses`; iniciar uno con otro activo devuelve `AcademicYear.AnotherActive`; iniciar uno válido funciona.
- La creación de clase por la IA aplica la misma regla.
- Actualiza las pruebas existentes que esperaban que crear un año lo dejara activo o cerrara el anterior.

## Lo que NO se toca
Los estados Closed y Archived, la regla «solo un año activo», los permisos (owner/admin) ni las firmas públicas de los endpoints. Al terminar, corre todas las pruebas y reporta.

## Orden de publicación
El frontend de esta tarea ya crea los años en Planeación y avisa que se activan con la primera clase. Se publica backend y frontend juntos, el backend primero.
