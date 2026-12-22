# Backend: trasladar estudiantes entre clases

## Contexto
En Estudiantes (dentro de una clase) hay un botón «Trasladar». Hoy solo existe la pantalla: no hay endpoint.
El `TransferStudentCourse` actual mueve la matrícula del año (curso institucional) y **no sirve para esto**:
aquí se mueve a alguien de una clase (`ClassEnrollment`) a otra.

Las notas (`GradeEntry`) cuelgan de la planilla de cada clase y la asistencia de las sesiones de cada clase.
**No se copian actividades, notas por actividad, planillas ni registros de asistencia.**

No hay usuarios ni datos reales: no hace falta compatibilidad hacia atrás.

## Reglas
1. Solo entre clases del mismo workspace, activas, del **mismo año escolar, mismo grado y misma asignatura**.
   Si no, rechazar con un error de validación que diga cuál de las tres falla.
2. El docente debe poder gestionar **las dos** clases.
3. No se puede trasladar a alguien que ya está activo en la clase destino.
4. Sirve para uno o varios estudiantes en una sola operación, todo o nada (una transacción).

## Qué pasa al trasladar
**Clase de origen**
- La matrícula no se borra: queda con estado `Transferred`.
- Sus notas, consolidados y asistencia se conservan, solo para consulta.
- Un trasladado no entra en lo que se hace de ahí en adelante: asistencia nueva, planilla, grupos aleatorios,
  ruleta, conteo de estudiantes y límites del plan. Revisar todos los lugares que leen `ClassEnrollments`.

**Clase destino**
- Se crea (o reactiva) la matrícula en estado `Active`, con la fecha del traslado.
- La asistencia cuenta desde esa fecha: las sesiones anteriores **no** pueden contarle como falta ni bajar
  su porcentaje.
- Las notas de los periodos abiertos empiezan de cero.

**Periodos cerrados**
- Por cada periodo **cerrado en el origen** se guarda en el destino solo la definitiva
  (la de `AcademicPeriodConsolidated`), con la clase de la que viene.
- Los periodos se emparejan por `PeriodNumber`.
- Esa definitiva **cuenta** para la nota del año en el destino cuando: las dos clases tienen la misma escala
  (`GradingScaleType`, `MinGrade`, `MaxGrade`) y el periodo equivalente en el destino existe.
- Si la escala es distinta o no hay periodo equivalente, se guarda **solo como referencia**, en la escala
  original. No convertir notas entre escalas.
- Si en el destino el periodo equivalente todavía está abierto, la definitiva se muestra como referencia y no
  reemplaza las notas que se registren allí.
- La definitiva traída no se edita como si fuera una actividad, y cerrar o reabrir periodos en el destino no
  debe borrarla ni recalcularla en cero.

Revisar que la usen: `GetClassStudents`, la planilla, el consolidado anual y las exportaciones.

## Historial
Guardar cada traslado y poder consultarlo desde el panel del estudiante:
fecha, clase de origen, clase destino, quién lo hizo, definitiva por periodo (con su escala y si cuenta o es
referencia) y porcentaje de asistencia que traía.

## Endpoints sugeridos
- `POST /classes/{classId}/students/transfer` con `{ targetClassId, studentIds: [] }`.
- `GET /students/{studentId}/transfers` para el historial.
- En la lista de la clase y en la planilla, indicar qué definitivas vienen de un traslado
  (por ejemplo `transferredFromClassName` por periodo).

Devolver en la respuesta del traslado cuántos se trasladaron y, por estudiante, qué periodos cuentan y cuáles
quedaron como referencia.

## Pruebas
- Rechaza otro grado, otra asignatura u otro año.
- Con periodo 1 cerrado y misma escala, la definitiva cuenta en el destino.
- Con escala distinta, queda como referencia.
- La asistencia anterior del destino no cuenta como falta.
- Ida y vuelta (A → B → A) no duplica matrículas ni pierde datos.
- Si falla un estudiante de un grupo, no se traslada ninguno.
