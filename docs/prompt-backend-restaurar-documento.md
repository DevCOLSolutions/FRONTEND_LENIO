# Prompt para la IA del backend: restaurar un documento archivado de Lenio Lab

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`.

## Qué falta

`DocumentTemplatesController` ya permite **archivar** un documento (`POST api/v1/document-templates/{templateId}/archive`), pero no hay forma de **restaurarlo**. El frontend ya tiene el botón "Restaurar" en la lista de documentos archivados y está esperando esta ruta.

## Qué implementar

- `POST api/v1/document-templates/{templateId}/unarchive`.
- Mismas reglas que `archive`: solo el autor del documento o quien es Owner/Admin del workspace; 403 si no; 404 si no existe en el workspace.
- Deja el documento con `IsArchived = false` y `ArchivedAtUtc = null` (método de dominio, sin setters públicos). Si el documento no está archivado, responde 200 con el documento tal cual (idempotente).
- Responde `ApiResponse.Create(DocumentTemplateSummaryResponse)` igual que `archive`.
- No cambies sus versiones: un documento restaurado conserva su versión publicada y su borrador.
- Command + handler + (validator si aplica), como el resto de la feature. Agrega pruebas (dominio y handler) y verifica que la solución compila y las pruebas pasan. No hace falta migración si no cambias el modelo.
