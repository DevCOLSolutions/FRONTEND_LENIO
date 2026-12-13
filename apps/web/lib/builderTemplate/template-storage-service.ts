import { Template } from "@/types/builderTemplate/template"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { FormTemplate, TemplateCategory } from "@/components/application/forms/types"
import { createNode } from "./template-node-factory"
import { MARGENES_DEFAULT, TamanoPagina } from "@/types/builderTemplate/template-page"
import { GRID_ROW_HEIGHT_MM } from "./template-node-css"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"

const STORAGE_KEY_TEMPLATES = "lenio_format_templates_v2"
const STORAGE_KEY_VERSIONS = "lenio_format_versions_v2"

// Plantillas enriquecidas iniciales
function createInitialMockTrees(): { templates: Template[]; versions: TemplateVersion[]; formTemplates: FormTemplate[] } {
  const rootPlaneacion: TemplateNode = createNode("section", {
    children: [
      createNode("title", {
        props: { value: "Planeación Semanal de Clases", level: 1, align: "center" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("subtitle", {
        props: { value: "Registro Curricular y Estrategias Pedagógicas", level: 2, align: "center" },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("divider", {
        placement: { row: 4, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("input", {
        props: { label: "Asignatura / Grado", placeholder: "Ej. Física General 10°A" },
        placement: { row: 5, column: 1, colSpan: 6, rowSpan: 2 },
      }),
      createNode("date", {
        props: { label: "Semana del", formato: "DD/MM/YYYY" },
        placement: { row: 5, column: 7, colSpan: 6, rowSpan: 2 },
      }),
      createNode("table", {
        props: {
          columns: [
            { id: "col_dia", label: "Día / Sesión", width: 30 },
            { id: "col_tema", label: "Eje Temático / Contenido", width: 50 },
            { id: "col_act", label: "Actividades de Aprendizaje", width: 60 },
            { id: "col_eva", label: "Criterio de Evaluación", width: 40 },
          ],
          mostrarEncabezado: true,
          mostrarPie: true,
          filasIniciales: 4,
          permitirAgregarFilas: true,
        },
        placement: { row: 7, column: 1, colSpan: 12, rowSpan: 8 },
      }),
      createNode("textarea", {
        props: { label: "Observaciones y Ajustes Razonables (PIAR)", rows: 3 },
        placement: { row: 15, column: 1, colSpan: 12, rowSpan: 3 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Prof. Carlos Mendoza", cargo: "Docente de Área" },
          captura: { tipo: "dibujo", requerida: true },
          mostrarLinea: true,
        },
        placement: { row: 18, column: 1, colSpan: 6, rowSpan: 5 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Coordinación Académica", cargo: "Visto Bueno" },
          captura: { tipo: "dibujo" },
          mostrarLinea: true,
        },
        placement: { row: 18, column: 7, colSpan: 6, rowSpan: 5 },
      }),
    ],
  })

  const rootActa: TemplateNode = createNode("section", {
    children: [
      createNode("title", {
        props: { value: "Acta de Reunión con Padres de Familia", level: 1, align: "center" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("divider", {
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("input", {
        props: { label: "Nombre del Estudiante", placeholder: "Apellidos y Nombres" },
        placement: { row: 4, column: 1, colSpan: 6, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Nombre del Acudiente", placeholder: "Nombre completo y parentesco" },
        placement: { row: 4, column: 7, colSpan: 6, rowSpan: 2 },
      }),
      createNode("textarea", {
        props: { label: "Motivo de la citación / Aspectos tratados", rows: 4 },
        placement: { row: 6, column: 1, colSpan: 12, rowSpan: 4 },
      }),
      createNode("textarea", {
        props: { label: "Compromisos Académicos y de Convivencia", rows: 4 },
        placement: { row: 10, column: 1, colSpan: 12, rowSpan: 4 },
      }),
      createNode("date", {
        props: { label: "Fecha de seguimiento", formato: "DD/MM/YYYY" },
        placement: { row: 14, column: 1, colSpan: 4, rowSpan: 2 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Acudiente Responsable" },
          captura: { tipo: "dibujo", requerida: true },
          mostrarLinea: true,
        },
        placement: { row: 16, column: 1, colSpan: 6, rowSpan: 5 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Docente / Director de Grupo" },
          captura: { tipo: "dibujo", requerida: true },
          mostrarLinea: true,
        },
        placement: { row: 16, column: 7, colSpan: 6, rowSpan: 5 },
      }),
    ],
  })

  const rootCircular: TemplateNode = createNode("section", {
    children: [
      createNode("title", {
        props: { value: "Circular Informativa Institucional", level: 1, align: "center" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("subtitle", {
        props: { value: "Colegio Mayor Integrado — Rectoría", level: 2, align: "center" },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("divider", {
        placement: { row: 4, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("text", {
        props: {
          value:
            "Apreciada comunidad educativa:\n\nPor medio de la presente nos permitimos informar el cronograma institucional correspondiente a la finalización del periodo escolar, así como las fechas de entrega de informes académicos y jornadas pedagógicas.",
          permitirSaltosDeLinea: true,
        },
        placement: { row: 5, column: 1, colSpan: 12, rowSpan: 4 },
      }),
      createNode("qr", {
        props: { value: "https://lenio.edu.co/comunicados/circular-01", size: 100, nivelCorreccion: "M" },
        placement: { row: 9, column: 1, colSpan: 4, rowSpan: 4 },
      }),
      createNode("text", {
        props: {
          value: "Escanea el código QR para validar la firma digital y consultar anexos oficiales en la plataforma.",
        },
        placement: { row: 9, column: 5, colSpan: 7, rowSpan: 2 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Dra. María Elena Restrepo", cargo: "Rectora Institucional" },
          captura: { tipo: "imagen" },
          mostrarLinea: true,
        },
        placement: { row: 13, column: 4, colSpan: 6, rowSpan: 5 },
      }),
    ],
  })

  const rootRubrica: TemplateNode = createNode("section", {
    children: [
      createNode("title", {
        props: { value: "Rúbrica de Evaluación: Informe de Laboratorio", level: 1, align: "center" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("subtitle", {
        props: { value: "Criterios de Valoración por Competencias", level: 2, align: "center" },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("divider", {
        placement: { row: 4, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("table", {
        props: {
          columns: [
            { id: "c_crit", label: "Criterio Pedagógico", width: 40 },
            { id: "c_bajo", label: "Bajo (1.0 - 2.9)", width: 35 },
            { id: "c_bas", label: "Básico (3.0 - 3.9)", width: 35 },
            { id: "c_alto", label: "Alto (4.0 - 4.5)", width: 35 },
            { id: "c_sup", label: "Superior (4.6 - 5.0)", width: 35 },
          ],
          mostrarEncabezado: true,
          mostrarPie: false,
          filasIniciales: 4,
          permitirAgregarFilas: false,
        },
        placement: { row: 5, column: 1, colSpan: 12, rowSpan: 10 },
      }),
      createNode("textarea", {
        props: { label: "Retroalimentación formativa y sugerencias de mejora", rows: 3 },
        placement: { row: 15, column: 1, colSpan: 12, rowSpan: 3 },
      }),
    ],
  })

  const rootGuia: TemplateNode = createNode("section", {
    children: [
      createNode("title", {
        props: { value: "Guía de Trabajo #3: Circuitos Eléctricos Mixtos", level: 1, align: "left" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("subtitle", {
        props: { value: "Taller Práctico Experimental - Grado 11°", level: 2, align: "left" },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("divider", {
        placement: { row: 4, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("text", {
        props: {
          value: "Instrucciones: Lea atentamente cada enunciado. Calcule las resistencias equivalentes y verifique con el simulador interactivo.",
        },
        placement: { row: 5, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("checkbox", {
        props: { label: "Paso 1: Identificación de nodos principales" },
        placement: { row: 7, column: 1, colSpan: 6, rowSpan: 1 },
      }),
      createNode("checkbox", {
        props: { label: "Paso 2: Simplificación de ramas en paralelo" },
        placement: { row: 8, column: 1, colSpan: 6, rowSpan: 1 },
      }),
      createNode("checkbox", {
        props: { label: "Paso 3: Reducción final de circuito en serie" },
        placement: { row: 9, column: 1, colSpan: 6, rowSpan: 1 },
      }),
      createNode("textarea", {
        props: { label: "Cálculos matemáticos y desarrollo paso a paso", rows: 5 },
        placement: { row: 10, column: 1, colSpan: 12, rowSpan: 5 },
      }),
    ],
  })

  const templates: Template[] = [
    {
      id: "tpl_1",
      nanoId: "formato-iso-plan-clase",
      organizationId: "org_1",
      nombre: "Formato ISO de plan de clase",
      descripcion: "Plantilla con estructura alineada a los estándares ISO para la planificación de clases.",
      categoria: "plan_clase",
      generationStrategy: "periodico",
      frecuencia: "semanal",
      creadoEn: "2026-06-01T10:00:00.000Z",
      creadoPor: "Coordinación Académica",
      modificadoEn: "2026-07-01T10:00:00.000Z",
    },
    {
      id: "tpl_2",
      nanoId: "informe-evaluacion-periodo",
      organizationId: "org_1",
      nombre: "Informe de evaluación por periodo",
      descripcion: "Formato para registrar y consolidar las valoraciones de los estudiantes por periodo.",
      categoria: "rubrica",
      generationStrategy: "periodico",
      frecuencia: "semanal",
      creadoEn: "2026-06-05T10:00:00.000Z",
      creadoPor: "Comité de Evaluación",
      modificadoEn: "2026-06-05T10:00:00.000Z",
    },
    {
      id: "tpl_3",
      nanoId: "consentimiento-informado",
      organizationId: "org_1",
      nombre: "Formato de consentimiento informado",
      descripcion: "Documento para el diligenciamiento de consentimientos de padres o acudientes.",
      categoria: "informe",
      generationStrategy: "unico",
      creadoEn: "2026-06-10T10:00:00.000Z",
      creadoPor: "Rectoría",
      modificadoEn: "2026-06-11T10:00:00.000Z",
    },
    {
      id: "tpl_4",
      nanoId: "comunicado-institucional",
      organizationId: "org_1",
      nombre: "Comunicado institucional",
      descripcion: "Formato para enviar comunicados a estudiantes, familias o comunidad educativa.",
      categoria: "comunicacion",
      generationStrategy: "informativo",
      creadoEn: "2026-07-20T10:00:00.000Z",
      creadoPor: "Dirección de Comunicaciones",
      modificadoEn: "2026-07-22T10:00:00.000Z",
    },
    {
      id: "tpl_5",
      nanoId: "acta-reunion-compromisos",
      organizationId: "org_1",
      nombre: "Acta de seguimiento y compromisos",
      descripcion: "Formato oficial para comités pedagógicos, actas de grado y compromisos institucionales.",
      categoria: "administrativa",
      generationStrategy: "unico",
      creadoEn: "2026-08-08T10:00:00.000Z",
      creadoPor: "Orientación Escolar",
      modificadoEn: "2026-08-10T10:00:00.000Z",
    },
    {
      id: "tpl_6",
      nanoId: "guia-taller-laboratorio",
      organizationId: "org_1",
      nombre: "Guía de taller y laboratorio",
      descripcion: "Estructura pedagógica con marco teórico, experimentos prácticos y preguntas de análisis.",
      categoria: "guia_taller",
      generationStrategy: "unico",
      creadoEn: "2026-08-15T10:00:00.000Z",
      creadoPor: "Área de Ciencias",
      modificadoEn: "2026-08-20T10:00:00.000Z",
    },
  ]

  const defaultCanvas = (tamano: TamanoPagina = "carta", orientacion: "portrait" | "landscape" = "portrait"): TemplateCanvas => ({
    page: {
      tamano,
      orientacion,
      margenes: MARGENES_DEFAULT,
    },
    grid: {
      columns: 12,
      rowHeightMm: GRID_ROW_HEIGHT_MM,
    },
  })

  const versions: TemplateVersion[] = [
    {
      id: "tplv_1",
      templateId: "tpl_1",
      versionNumber: 1,
      status: "published",
      root: rootPlaneacion,
      canvas: defaultCanvas("carta", "portrait"),
      variables: [],
      createdAt: "2026-06-01T10:00:00.000Z",
      createdBy: "Coordinación Académica",
      publishedAt: "2026-06-01T12:00:00.000Z",
    },
    {
      id: "tplv_2",
      templateId: "tpl_2",
      versionNumber: 1,
      status: "published",
      root: rootRubrica,
      canvas: defaultCanvas("carta", "landscape"),
      variables: [],
      createdAt: "2026-06-05T10:00:00.000Z",
      createdBy: "Comité de Evaluación",
      publishedAt: "2026-06-05T12:00:00.000Z",
    },
    {
      id: "tplv_3",
      templateId: "tpl_3",
      versionNumber: 1,
      status: "published",
      root: rootActa,
      canvas: defaultCanvas("carta", "portrait"),
      variables: [],
      createdAt: "2026-06-10T10:00:00.000Z",
      createdBy: "Rectoría",
      publishedAt: "2026-06-11T10:00:00.000Z",
    },
    {
      id: "tplv_4",
      templateId: "tpl_4",
      versionNumber: 1,
      status: "published",
      root: rootCircular,
      canvas: defaultCanvas("a4", "portrait"),
      variables: [],
      createdAt: "2026-07-20T10:00:00.000Z",
      createdBy: "Dirección de Comunicaciones",
      publishedAt: "2026-07-22T10:00:00.000Z",
    },
    {
      id: "tplv_5",
      templateId: "tpl_5",
      versionNumber: 1,
      status: "published",
      root: rootActa,
      canvas: defaultCanvas("carta", "portrait"),
      variables: [],
      createdAt: "2026-08-08T10:00:00.000Z",
      createdBy: "Orientación Escolar",
      publishedAt: "2026-08-10T10:00:00.000Z",
    },
    {
      id: "tplv_6",
      templateId: "tpl_6",
      versionNumber: 1,
      status: "draft",
      root: rootGuia,
      canvas: defaultCanvas("carta", "portrait"),
      variables: [],
      createdAt: "2026-08-15T10:00:00.000Z",
      createdBy: "Área de Ciencias",
    },
  ]

  const categoryLabels: Record<TemplateCategory, string> = {
    plan_clase: "Académica",
    rubrica: "Evaluación",
    guia_taller: "Académica",
    examen: "Evaluación",
    informe: "Institucionales",
    institucional: "Institucionales",
    comunicacion: "Comunicaciones",
    administrativa: "Administrativas",
  }

  const formTemplates: FormTemplate[] = templates.map((t, idx) => {
    const version = versions.find((v) => v.templateId === t.id)
    const cat = (t.categoria as TemplateCategory) || "plan_clase"
    return {
      id: t.id,
      nanoId: t.nanoId,
      title: t.nombre,
      description: t.descripcion || "",
      category: cat,
      categoryLabel: categoryLabels[cat] || "Formato",
      status: version?.status === "published" ? "publicado" : "borrador",
      author: t.creadoPor,
      courseName: idx === 0 ? "Física General 10°A" : idx === 3 ? "Química 10° & 11°" : idx === 4 ? "Física 11°B" : "Institucional",
      createdAt: t.creadoEn.split("T")[0] || "",
      updatedAt: idx === 0 ? "01 Jul" : idx === 1 ? "05 Jun" : idx === 2 ? "11 Jun" : idx === 3 ? "Ayer" : "10 Ago",
      isInstitutional: idx < 3,
      color: idx === 0 ? "#3b82f6" : idx === 1 ? "#8b5cf6" : idx === 2 ? "#10b981" : idx === 3 ? "#ec4899" : "#f59e0b",
    }
  })

  return { templates, versions, formTemplates }
}

export class TemplateStorageService {
  private static isBrowser(): boolean {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  }

  private static getInitialData() {
    return createInitialMockTrees()
  }

  static getTemplates(): Template[] {
    if (!this.isBrowser()) return this.getInitialData().templates
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TEMPLATES)
      if (!raw) {
        const initial = this.getInitialData()
        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(initial.templates))
        localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(initial.versions))
        return initial.templates
      }
      return JSON.parse(raw)
    } catch {
      return this.getInitialData().templates
    }
  }

  static getFormTemplates(): FormTemplate[] {
    const templates = this.getTemplates()
    const versions = this.getVersions()

    const categoryLabels: Record<TemplateCategory, string> = {
      plan_clase: "Académica",
      rubrica: "Evaluación",
      guia_taller: "Académica",
      examen: "Evaluación",
      informe: "Institucionales",
      institucional: "Institucionales",
      comunicacion: "Comunicaciones",
      administrativa: "Administrativas",
    }

    return templates.map((t, idx) => {
      const templateVersions = versions.filter((v) => v.templateId === t.id)
      const isPublished = templateVersions.some((v) => v.status === "published")
      const cat = (t.categoria as TemplateCategory) || "plan_clase"

      return {
        id: t.id,
        nanoId: t.nanoId,
        title: t.nombre,
        description: t.descripcion || "",
        category: cat,
        categoryLabel: categoryLabels[cat] || "Formato",
        generationStrategy: t.generationStrategy || "unico",
        frecuencia: t.frecuencia,
        status: isPublished ? "publicado" : "borrador",
        author: t.creadoPor || "Docente",
        courseName: "General",
        createdAt: t.creadoEn ? t.creadoEn.split("T")[0]! : "Reciente",
        updatedAt: t.modificadoEn ? t.modificadoEn.split("T")[0]! : "Hoy",
        isInstitutional: idx < 4,
        color: ["#3b82f6", "#8b5cf6", "#10b981", "#ec4899", "#f59e0b"][idx % 5],
      }
    })
  }

  static getTemplateByNanoId(nanoId: string): Template | null {
    const templates = this.getTemplates()
    const found = templates.find((t) => t.nanoId === nanoId || t.id === nanoId)
    if (found) return found

    const legacyMap: Record<string, string> = {
      "plan-sem": "formato-iso-plan-clase",
      "acta-padres": "consentimiento-informado",
      "circular-01": "comunicado-institucional",
      "rubrica-lab-quimica": "informe-evaluacion-periodo",
      "guia-circuitos-1": "guia-taller-laboratorio",
    }
    if (legacyMap[nanoId]) {
      return templates.find((t) => t.nanoId === legacyMap[nanoId]) || null
    }
    return null
  }

  static getVersions(templateId?: string): TemplateVersion[] {
    if (!this.isBrowser()) {
      const all = this.getInitialData().versions
      return templateId ? all.filter((v) => v.templateId === templateId) : all
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VERSIONS)
      let versions: TemplateVersion[] = []
      if (!raw) {
        const initial = this.getInitialData()
        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(initial.templates))
        localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(initial.versions))
        versions = initial.versions
      } else {
        versions = JSON.parse(raw)
      }
      return templateId ? versions.filter((v) => v.templateId === templateId) : versions
    } catch {
      const all = this.getInitialData().versions
      return templateId ? all.filter((v) => v.templateId === templateId) : all
    }
  }

  static saveDraft(
    templateId: string,
    root: TemplateNode,
    canvas: TemplateCanvas,
    variables: TemplateVariable[] = []
  ): TemplateVersion {
    const allVersions = this.getVersions()
    const template = this.getTemplates().find((t) => t.id === templateId)
    const existingDraft = allVersions.find((v) => v.templateId === templateId && v.status === "draft")

    let updatedVersion: TemplateVersion

    if (existingDraft) {
      updatedVersion = {
        ...existingDraft,
        root,
        canvas,
        variables,
      }
      const newVersions = allVersions.map((v) => (v.id === existingDraft.id ? updatedVersion : v))
      this.persistVersions(newVersions)
    } else {
      const maxVersion = Math.max(0, ...allVersions.filter((v) => v.templateId === templateId).map((v) => v.versionNumber))
      updatedVersion = {
        id: `tplv_${Date.now()}`,
        templateId,
        versionNumber: maxVersion + 1,
        status: "draft",
        root,
        canvas,
        variables,
        createdAt: new Date().toISOString(),
        createdBy: template?.creadoPor || "Docente",
      }
      this.persistVersions([updatedVersion, ...allVersions])
    }

    if (template) {
      this.updateTemplate(template.nanoId, { modificadoEn: new Date().toISOString() })
    }

    return updatedVersion
  }

  static publishVersion(templateId: string, versionId: string): TemplateVersion | null {
    const allVersions = this.getVersions()
    let publishedVersion: TemplateVersion | null = null

    const newVersions = allVersions.map((v) => {
      if (v.templateId === templateId) {
        if (v.id === versionId) {
          publishedVersion = {
            ...v,
            status: "published" as const,
            publishedAt: new Date().toISOString(),
          }
          return publishedVersion
        } else if (v.status === "published") {
          // Archivar versión previa si existía
          return {
            ...v,
            status: "archived" as const,
            archivedAt: new Date().toISOString(),
          }
        }
      }
      return v
    })

    if (publishedVersion) {
      this.persistVersions(newVersions)
      const template = this.getTemplates().find((t) => t.id === templateId)
      if (template) {
        this.updateTemplate(template.nanoId, { modificadoEn: new Date().toISOString() })
      }
    }

    return publishedVersion
  }

  static createTemplateWithInitialVersion(
    templateData: Partial<Template>,
    pageSetup?: {
      pageSize: "carta" | "a4" | "oficio" | "circular"
      orientation: "portrait" | "landscape"
      margins: { top: number; bottom: number; left: number; right: number }
    }
  ): { template: Template; version: TemplateVersion } {
    const templates = this.getTemplates()
    const versions = this.getVersions()

    const now = new Date().toISOString()
    const templateId = `tpl_${Date.now()}`
    const nanoId = templateData.nanoId || `formato-${Date.now()}`

    const newTemplate: Template = {
      id: templateId,
      nanoId,
      organizationId: templateData.organizationId || "org_1",
      nombre: templateData.nombre || "Nuevo Formato",
      descripcion: templateData.descripcion || "",
      categoria: templateData.categoria || "plan_clase",
      generationStrategy: templateData.generationStrategy || "unico",
      frecuencia: templateData.frecuencia,
      creadoEn: now,
      creadoPor: templateData.creadoPor || "Docente",
      modificadoEn: now,
    }

    const canvas: TemplateCanvas = {
      page: {
        tamano: pageSetup?.pageSize || "carta",
        orientacion: pageSetup?.orientation || "portrait",
        margenes: pageSetup?.margins || MARGENES_DEFAULT,
      },
      grid: {
        columns: 12,
        rowHeightMm: GRID_ROW_HEIGHT_MM,
      },
    }

    const initialVersion: TemplateVersion = {
      id: `tplv_${Date.now()}`,
      templateId,
      versionNumber: 1,
      status: "draft",
      root: createNode("section"),
      canvas,
      variables: [],
      createdAt: now,
      createdBy: newTemplate.creadoPor,
    }

    this.persistTemplates([newTemplate, ...templates])
    this.persistVersions([initialVersion, ...versions])

    return { template: newTemplate, version: initialVersion }
  }

  static createTemplateFromBlock(
    block: ComponentLibraryItem,
    customName?: string
  ): { template: Template; version: TemplateVersion } {
    const templates = this.getTemplates()
    const versions = this.getVersions()

    const now = new Date().toISOString()
    const templateId = `tpl_${Date.now()}`
    const nanoId = `formato-${Date.now()}`

    const cat: TemplateCategory =
      block.category === "academic" ? "plan_clase" : block.category === "institutional" ? "informe" : "rubrica"

    const newTemplate: Template = {
      id: templateId,
      nanoId,
      organizationId: "org_1",
      nombre: customName || `Plantilla: ${block.nombre}`,
      descripcion: block.descripcion || "Plantilla creada a partir de bloque predefinido de la biblioteca.",
      categoria: cat,
      generationStrategy: "unico",
      creadoEn: now,
      creadoPor: "Docente",
      modificadoEn: now,
    }

    const canvas: TemplateCanvas = {
      page: {
        tamano: "carta",
        orientacion: "portrait",
        margenes: MARGENES_DEFAULT,
      },
      grid: {
        columns: 12,
        rowHeightMm: GRID_ROW_HEIGHT_MM,
      },
    }

    const clonedRoot = JSON.parse(JSON.stringify(block.rootNode))
    clonedRoot.id = `node_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`

    const initialVersion: TemplateVersion = {
      id: `tplv_${Date.now()}`,
      templateId,
      versionNumber: 1,
      status: "draft",
      root: clonedRoot,
      canvas,
      variables: [],
      createdAt: now,
      createdBy: newTemplate.creadoPor,
    }

    this.persistTemplates([newTemplate, ...templates])
    this.persistVersions([initialVersion, ...versions])

    return { template: newTemplate, version: initialVersion }
  }

  static updateTemplate(nanoId: string, updates: Partial<Template>): Template | null {
    const templates = this.getTemplates()
    const idx = templates.findIndex((t) => t.nanoId === nanoId || t.id === nanoId)
    if (idx === -1) return null

    const updated = {
      ...templates[idx]!,
      ...updates,
      modificadoEn: new Date().toISOString(),
    }

    templates[idx] = updated
    this.persistTemplates(templates)
    return updated
  }

  static duplicateTemplate(nanoId: string): Template | null {
    const original = this.getTemplateByNanoId(nanoId)
    if (!original) return null

    const originalVersions = this.getVersions(original.id)
    const latestVersion = originalVersions[0]

    const newTemplateId = `tpl_${Date.now()}`
    const newNanoId = `${original.nanoId}-copia-${Date.now().toString().slice(-4)}`
    const now = new Date().toISOString()

    const duplicatedTemplate: Template = {
      ...original,
      id: newTemplateId,
      nanoId: newNanoId,
      nombre: `${original.nombre} (Copia)`,
      creadoEn: now,
      modificadoEn: now,
    }

    const duplicatedVersion: TemplateVersion = {
      id: `tplv_${Date.now()}`,
      templateId: newTemplateId,
      versionNumber: 1,
      status: "draft",
      root: latestVersion ? structuredClone(latestVersion.root) : createNode("section"),
      canvas: latestVersion ? structuredClone(latestVersion.canvas) : {
        page: { tamano: "carta", orientacion: "portrait", margenes: MARGENES_DEFAULT },
        grid: { columns: 12, rowHeightMm: GRID_ROW_HEIGHT_MM },
      },
      variables: latestVersion ? structuredClone(latestVersion.variables) : [],
      createdAt: now,
      createdBy: original.creadoPor,
    }

    this.persistTemplates([duplicatedTemplate, ...this.getTemplates()])
    this.persistVersions([duplicatedVersion, ...this.getVersions()])

    return duplicatedTemplate
  }

  static deleteTemplate(idOrNanoId: string): boolean {
    const templates = this.getTemplates()
    const target = templates.find((t) => t.id === idOrNanoId || t.nanoId === idOrNanoId)
    if (!target) return false

    const newTemplates = templates.filter((t) => t.id !== target.id)
    const newVersions = this.getVersions().filter((v) => v.templateId !== target.id)

    this.persistTemplates(newTemplates)
    this.persistVersions(newVersions)
    return true
  }

  private static persistTemplates(templates: Template[]) {
    if (!this.isBrowser()) return
    try {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates))
    } catch (e) {
      console.error("Error saving templates to localStorage", e)
    }
  }

  private static persistVersions(versions: TemplateVersion[]) {
    if (!this.isBrowser()) return
    try {
      localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(versions))
    } catch (e) {
      console.error("Error saving versions to localStorage", e)
    }
  }
}
