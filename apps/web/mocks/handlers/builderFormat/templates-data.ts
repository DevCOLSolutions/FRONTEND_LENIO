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
        createNode("signature", {
            props: {
                firmante: {
                    variableNombre: "docente.nombre"
                },
                captura: {
                    tipo: "dibujo"
                }
            },
            placement: {
                row: 1,
                column: 1,
                colSpan: 8,
                rowSpan: 6
            }

        })

    ],
})



const rootActaReunion = createNode("section", {
    children: [
        createNode("title", { props: { value: "Acta de Reunión", level: 1 } }),
        createNode("textarea", {
            props: { label: "Motivo de la reunión", rows: 5 },
            placement: { rowSpan: 5 }, // ← coherente con rows
        }),
        createNode("input", { props: { label: "Nombre del acudiente" } }),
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
        versionNumber: 1,
        status: "published",

        root: rootPlaneacion,

        canvas: {
            page: {
                tamano: "carta",
                margenes: {
                    top: 20,
                    bottom: 20,
                    left: 20,
                    right: 20,
                },
            },

            grid: {
                columns: 12,
                rowHeightMm: 5,
            },
        },

        variables: [
            { key: "curso", label: "Curso", fuente: "curso" },
            { key: "docente", label: "Docente", fuente: "docente" },
        ],

        createdAt: "2026-06-01T10:00:00.000Z",
        createdBy: USER_ID,
        publishedAt: "2026-06-01T12:00:00.000Z",
    },
    {
        id: "tplv_2",
        templateId: "tpl_2",
        versionNumber: 1,
        status: "draft",

        root: rootActaReunion,

        canvas: {
            page: {
                tamano: "carta",
                margenes: {
                    top: 20,
                    bottom: 20,
                    left: 20,
                    right: 20,
                },
            },

            grid: {
                columns: 12,
                rowHeightMm: 5,
            },
        },

        variables: [
            {
                key: "docente.nombre",
                label: "Nombre del docente",
                fuente: "docente",
            },
        ],

        createdAt: "2026-06-05T10:00:00.000Z",
        createdBy: USER_ID,
    },
    {
        id: "tplv_3",
        templateId: "tpl_3",
        versionNumber: 3,
        status: "published",

        root: rootActaReunion,

        canvas: {
            page: {
                tamano: "a4",
                margenes: {
                    top: 25,
                    bottom: 20,
                    left: 25,
                    right: 20,
                },
            },

            grid: {
                columns: 24,
                rowHeightMm: 4,
            },
        },

        variables: [
            {
                key: "institucion.nombre",
                label: "Institución",
                fuente: "institucion",
            },
            {
                key: "fecha",
                label: "Fecha",
                fuente: "fecha",
            },
        ],

        createdAt: "2026-06-10T08:00:00.000Z",
        createdBy: USER_ID,
        publishedAt: "2026-06-11T09:30:00.000Z",
    }
]

export function generarNanoId() {
    return nanoid(8)
}