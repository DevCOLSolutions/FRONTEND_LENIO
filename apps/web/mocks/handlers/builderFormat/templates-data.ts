// mocks/handlers/templates-data.ts
import { nanoid } from "nanoid"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { Template } from "@/types/builderTemplate/template"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

const ORG_ID = "org_1"
const USER_ID = "usr_1"

// ---------- Árboles raíz (uno por formato) ----------

const rootPlaneacion = createNode("section", {
    children: [
        createNode("title", { props: { value: "Planeación Semanal — {{curso}}", level: 1 } }),

    ],
})

const rootActaReunion = createNode("section", {
    children: [
        createNode("title", { props: { value: "Acta de Reunión", level: 1 } }),
        createNode("input", { props: { label: "Nombre del acudiente" } }),
        createNode("textarea", { props: { label: "Motivo de la reunión", rows: 4 } }),
        createNode("signature", {
            props: {
                firmante: { variableNombre: "docente.nombre" },
                captura: { tipo: "dibujo" },
            },
        }),
    ],
})

// ---------- Templates ----------

export const mockTemplates: Template[] = [
    {
        id: "tpl_1",
        nanoId: "plan-sem",
        organizationId: ORG_ID,
        nombre: "Planeación Semanal",
        descripcion: "Formato de planeación de clase por semana",
        categoria: "academic",
        generationStrategy: "periodico",
        frecuencia: "semanal",
        creadoEn: "2026-06-01T10:00:00.000Z",
        creadoPor: USER_ID,
        modificadoEn: "2026-07-01T10:00:00.000Z",
    },
    {
        id: "tpl_2",
        nanoId: "acta-padres",
        organizationId: ORG_ID,
        nombre: "Acta de Reunión con Padres",
        descripcion: "Formato para citaciones y reuniones individuales",
        categoria: "institutional",
        generationStrategy: "unico",
        creadoEn: "2026-06-05T10:00:00.000Z",
        creadoPor: USER_ID,
        modificadoEn: "2026-06-05T10:00:00.000Z",
    },
    {
        id: "tpl_3",
        nanoId: "circular-01",
        organizationId: ORG_ID,
        nombre: "Circular Informativa",
        categoria: "administrative",
        generationStrategy: "informativo",
        creadoEn: "2026-06-10T10:00:00.000Z",
        creadoPor: USER_ID,
        modificadoEn: "2026-06-10T10:00:00.000Z",
    },
]

// ---------- Versiones ----------

export const mockTemplateVersions: TemplateVersion[] = [
    {
        id: "tplv_1",
        templateId: "tpl_1",
        version: 1,
        status: "publicado",
        root: rootPlaneacion,
        page: { tamano: "carta", margenes: { top: 20, bottom: 20, left: 20, right: 20 } },
        variables: [
            { key: "curso", label: "Curso", fuente: "curso" },
            { key: "docente", label: "Docente", fuente: "docente" },
        ],
        creadoEn: "2026-06-01T10:00:00.000Z",
        creadoPor: USER_ID,
        publicadoEn: "2026-06-01T12:00:00.000Z",
    },
    {
        id: "tplv_2",
        templateId: "tpl_2",
        version: 1,
        status: "borrador",
        root: rootActaReunion,
        page: { tamano: "carta", margenes: { top: 20, bottom: 20, left: 20, right: 20 } },
        variables: [{ key: "docente.nombre", label: "Nombre del docente", fuente: "docente" }],
        creadoEn: "2026-06-05T10:00:00.000Z",
        creadoPor: USER_ID,
    },
    {
        id: "tplv_3",
        templateId: "tpl_3",
        version: 1,
        status: "borrador",
        root: rootActaReunion,
        page: { tamano: "carta", margenes: { top: 20, bottom: 20, left: 20, right: 20 } },
        variables: [{ key: "docente.nombre", label: "Nombre del docente", fuente: "docente" }],
        creadoEn: "2026-06-05T10:00:00.000Z",
        creadoPor: USER_ID,
    },
]

export function generarNanoId() {
    return nanoid(8)
}