# Plan: Preferencias académicas (sistemas de valoración y estructuras de evaluación)

Es un paréntesis para dejar **clases y evaluación completas** antes de volver a la IA, que se retoma al final (herramientas de plantilla de estructura, etc.). Parte de `plan-ia-plantilla-evaluacion.md`.

## Qué encontramos

1. El backend ya tiene crear, editar y borrar plantillas de valoración (`/grading-templates`), pero el frontend solo las lista. En Configuración → Espacio, "Preferencias académicas" es solo lectura.
2. La clase guarda una **copia** de la plantilla y no recuerda de cuál vino. Su sección "Valoración" parece la plantilla pero es la configuración propia de la clase.
3. Aplicar y guardar como plantilla solo existe en la pestaña Evaluaciones, escondido.
4. Las estructuras de evaluación (categorías, subniveles y actividades con pesos) ya pueden ser plantilla en el backend (`isTemplate` y `clone`), pero no hay dónde verlas ni administrarlas, y no se puede editar ni borrar una plantilla de estructura.
5. Los permisos de plantillas son distintos entre la IA y el CRUD manual, y los decimales también.

## Decisiones tomadas (por el dueño)

1. **Preferencias académicas es un lugar con varias preferencias**, cada una con su tarjeta, su estado vacío y su botón de agregar. Hoy son **dos**:
   - **Sistemas de valoración** (plantillas de valoración).
   - **Estructuras de evaluación** (las que se arman en la planilla de calificaciones, para no repetirlas en cada clase).
2. **No** hay "Próximamente" en esta sección.
3. **Descriptores de desempeño**: no son una preferencia del espacio. Siguen por clase y periodo.
4. **Pesos de la asistencia**: se **retiran**. La asistencia no tendrá pesos por estado.
5. Se hace en este orden y se cierra el paréntesis: la IA se retoma al final.

## Diseño

### Preferencias académicas (Configuración → Espacio)

Un bloque con dos tarjetas apiladas, cada una con título, descripción corta y su contenido. Mismo patrón para las dos:

- **Con datos:** lista dentro de un contenedor `rounded-lg border border-border`, una fila por elemento, con menú de acciones.
- **Sin datos:** estado vacío (icono, título, una línea de para qué sirve y botón "Agregar").
- **Cargando:** esqueleto. **Error:** mensaje con "Reintentar". Un fallo en una tarjeta no rompe la otra.

**Sistemas de valoración**
- Fila: nombre, escala ("1,0 a 5,0 · aprueba con 3,0"), barra pequeña con los niveles en colores de la paleta, insignia "Predeterminada".
- Acciones: Editar, Duplicar, Marcar como predeterminada, Eliminar.
- Agregar y Editar abren un diálogo con asistente de dos pasos (escala y niveles). Campos: nombre, tipo de escala, mínimo, máximo, nota para aprobar, decimales (0 a 2) y niveles (nombre, código corto, rango, aprueba o no). Valida rangos sin cruces ni huecos. **Sin pesos de asistencia.**
- Eliminar: confirmación que dice que las clases que ya la usan no cambian; si es la última, avisa que el espacio queda sin sistema de valoración y que no se podrán crear clases hasta definir uno; si es la predeterminada, lo dice.
- Si ya existe el nombre: mensaje claro en el campo.

**Estructuras de evaluación**
- Fila: nombre, resumen ("4 categorías · 12 actividades"), sus categorías de primer nivel con su peso en porcentaje.
- Acciones: Ver estructura (vista de árbol de solo lectura), Editar nombre y descripción, Duplicar, Eliminar.
- Cómo se crean: desde la planilla de una clase, con "Guardar como plantilla de estructura" (ya existe el `clone` con `asTemplate`). En la tarjeta, el botón "Agregar" explica esto y lleva a elegir una clase, para no duplicar el constructor de estructuras.
- Cómo se aplican: en la planilla de la clase, "Usar una estructura guardada" (clona la plantilla a la clase y periodo).

### Clase (Configuración → Valoración)

- Arriba, una tarjeta "Sistema de valoración": **"Creada desde: Escala nacional (MEN) 1,0 a 5,0"** (o "Sin plantilla de origen" si es una clase vieja o la plantilla se eliminó), con **Cambiar plantilla** y **Guardar como plantilla**. Mismas acciones que hoy están en Evaluaciones, ahora donde se esperan.
- Las secciones de abajo se renombran para que no parezcan la plantilla: **"Escala de esta clase"** y **"Niveles de desempeño de esta clase"**, con una línea que dice que cambiarlos no modifica la plantilla.

### Asistencia

- Sin pesos por estado. Porcentaje de asistencia = sesiones en que estuvo presente ÷ sesiones que cuentan. Un estado cuenta o no cuenta (`affectsAttendanceRate`) y es presencia o no (`isPresent`). La interfaz no muestra pesos (ya no los mostraba).

## Fases

| # | Fase | Quién |
|---|---|---|
| 1 | Backend: quitar pesos de asistencia, alinear permisos y decimales de plantillas, duplicar y predeterminada, origen de plantilla en la clase, y editar y borrar plantillas de estructura. Ver `prompt-backend-preferencias-academicas.md`. | Gemini |
| 2 | Frontend: hub de Preferencias académicas con la tarjeta de sistemas de valoración completa y preview con todos los estados. | Yo (no depende del backend, salvo duplicar y predeterminada) |
| 3 | Frontend: tarjeta de estructuras de evaluación y acciones en la planilla. | Yo, tras la fase 1 |
| 4 | Frontend: sección de la clase con origen de plantilla, cambiar y guardar. | Yo, tras la fase 1 |
| 5 | Prueba completa con estados vacíos, con datos y con errores. | Ambos |

## Riesgos

- Quitar pesos de asistencia cambia el porcentaje de clases ya registradas (un "tarde" dejaba de valer 0,8). Se decide que cuente como presente; se avisa en el reporte.
- Borrar la última plantilla deja el espacio sin sistema de valoración. Está cubierto con el aviso y con el comportamiento de la IA (ofrece crearlo).
- Permisos: en espacios institucionales solo propietario y administrador gestionan plantillas, igual en la IA y en el CRUD manual.
