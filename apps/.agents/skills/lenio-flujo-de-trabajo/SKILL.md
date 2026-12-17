---
name: lenio-flujo-de-trabajo
description: >-
  Proceso obligatorio de Lenio para cualquier tarea de desarrollo (frontend y backend): una rama por feature, terminar la feature antes de abrir otra, commits temáticos y catálogo de funcionalidades al día. Usar SIEMPRE al empezar una acción nueva (feature, arreglo, refactor, documento), al proponer commits o ramas, y cuando el usuario pida algo distinto a mitad de una feature abierta.
---

# Flujo de trabajo de Lenio

Lenio está en producción. Lo que llega a `main` lo ven los docentes, así que cada cambio sigue el mismo camino y se termina antes de pasar al siguiente.

## Ramas

- `main` = producción. `dev` = lo que se está probando. Una rama por feature que sale de `dev`.
- Nombres: `feat/<tema>`, `fix/<tema>`, `docs/<tema>`, `chore/<tema>`. Un arreglo urgente de producción sale de `main` como `fix/<tema>`.
- Frontend (`DevCOLSolutions/FRONTEND_LENIO`) y backend (`DevCOLSolutions/BACKEND_LENIO`) siguen las mismas reglas. Del backend trabaja sobre todo otra IA (Gemini) a partir de prompts en `docs/prompt-backend-*.md`: no edites archivos que ella esté tocando; escribe el prompt.
- Yo nunca hago `git push`. El usuario sube y aprueba los pull requests.

## Antes de empezar cualquier acción

1. **Mira el estado:** `git branch --show-current` y `git status --short`.
2. **¿Hay una feature abierta sin terminar?** (rama `feat/*` o `fix/*` con commits que no están en `dev`, o cambios sin commit).
   - Dilo en una línea y propón **terminarla primero**. No empieces otra cosa sin que el usuario lo decida de forma explícita.
   - Si el usuario insiste en cambiar, deja la feature anotada como pausada (rama, qué falta) en `docs/pendientes-siguiente-version.md` y recién entonces sigue.
3. **Nombra la feature** en una frase y propón la rama. Crea la rama desde `dev` (o desde `main` si es un arreglo urgente).
4. **Define qué significa "terminada"** con el usuario si no es obvio (ver abajo).

## Mantener el foco

Mientras haya una feature abierta:

- Si el usuario pide algo distinto, **no lo ejecutes de inmediato**. Responde corto: qué falta de la feature actual y propón dos caminos: terminarla y luego lo nuevo, o anotar lo nuevo en pendientes. Si es una tarea independiente y de peso, ofrécela como sesión aparte.
- Si descubres algo ajeno a la feature (un bug, una mejora, un refactor), **anótalo en `docs/pendientes-siguiente-version.md`** y sigue. No lo arregles de pasada.
- Si el alcance crece, di cuánto creció y propón recortar o dividir en dos features.
- Si el usuario confirma de forma explícita que cambia de tarea, respétalo sin discutir.

## Una feature está terminada cuando

- Hace lo que el usuario pidió, de punta a punta, incluido lo que depende del backend (prompt entregado y reportado, o endpoint ya probado).
- `npx tsc --noEmit` limpio, `npx eslint` de los archivos tocados sin errores y `npx vitest run` pasando, en `apps/web`. En el backend: `dotnet build` y las pruebas.
- Si se ve en pantalla: verificada en el navegador (estados vacío, con datos y error) y, si es una tarjeta o visual nuevo, con su página de preview.
- El **catálogo de funcionalidades está actualizado** (ver abajo).
- Los textos siguen la voz de producto y las reglas de `lenio-design-system`.
- Los commits son temáticos y la rama queda lista para el pull request.

## Commits

- Un tema por commit. Mensaje en español que diga qué cambió y por qué importa.
- Siempre `git add` con **rutas explícitas**; nunca `apps/web` completo. No subir archivos locales (`.claude/`, `WorkspaceFrontend.code-workspace`, `apps/web/eslint-summary.cjs`, `apps/web/public/sample.pdf`, `apps/web/scratch/`, `apps/web/app/zz-*`).
- Commitea solo cuando el usuario lo pida. Termina con la línea `Co-Authored-By` indicada por el entorno.
- En el frontend, el autor es `digitalcetiteam-source` (ya configurado): Vercel bloquea despliegues de otros autores.

## Catálogo de funcionalidades

`docs/catalogo-de-funcionalidades.md` es la lista viva de lo que la aplicación puede hacer, por área y con su estado. Al terminar una feature:

1. Añade o actualiza la fila de la capacidad (qué permite al docente, estado, pantalla, API, si la IA puede hacerlo).
2. Si la feature cambia lo que la IA puede hacer, actualiza también la tabla de herramientas de IA.
3. Incluye el cambio del catálogo en la misma rama, en su propio commit (`docs: catálogo …`).

## Al cerrar

Deja dicho, en pocas líneas: qué quedó hecho, qué no se verificó, el nombre de la rama y los pasos para el usuario (`git push`, pull request a `dev`, desplegar). Luego, qué sigue según el plan de fases (`docs/plan-fases-producto.md`).
