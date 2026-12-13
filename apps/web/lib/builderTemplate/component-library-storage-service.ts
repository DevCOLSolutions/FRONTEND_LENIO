import { ComponentLibraryItem, ComponentLibraryCategory, ComponentLibraryScope } from "@/types/builderTemplate/component-library"
import { createNode } from "./template-node-factory"
import { filtrarBibliotecaVisible } from "./component-library-rules"

const STORAGE_KEY_LIBRARY = "lenio_component_library_v4"

/**
 * Crea el catálogo de secciones organizadas predeterminadas del sistema.
 * Estas secciones siempre están disponibles para cualquier usuario y plantilla.
 */
function createDefaultSystemLibrary(): ComponentLibraryItem[] {
  const now = "2026-06-01T10:00:00.000Z"

  // 1. Encabezado Institucional (Header de Plantilla)
  const headerNode = createNode("section", {
    props: { name: "Encabezado Institucional", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 14 },
    children: [
      createNode("title", {
        props: { value: "INSTITUCIÓN EDUCATIVA DISTRITAL", level: 1, align: "center" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 3 },
      }),
      createNode("subtitle", {
        props: { value: "Plan de Clase y Registro Pedagógico Curricular", level: 2, align: "center" },
        placement: { row: 4, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("divider", {
        placement: { row: 6, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("input", {
        props: { label: "Docente Titular", placeholder: "Nombre completo del docente" },
        placement: { row: 7, column: 1, colSpan: 6, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Área / Asignatura", placeholder: "Ej. Matemáticas / Ciencias" },
        placement: { row: 7, column: 7, colSpan: 6, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Grado / Grupo", placeholder: "Ej. Grado 10°A" },
        placement: { row: 9, column: 1, colSpan: 4, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Periodo Académico", placeholder: "Ej. Primer Periodo" },
        placement: { row: 9, column: 5, colSpan: 4, rowSpan: 2 },
      }),
      createNode("date", {
        props: { label: "Fecha de Planeación", formato: "DD/MM/YYYY" },
        placement: { row: 9, column: 9, colSpan: 4, rowSpan: 2 },
      }),
    ],
  })

  // 2. Ficha de Identificación del Estudiante
  const studentNode = createNode("section", {
    props: { name: "Datos de Identificación del Estudiante", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 8 },
    children: [
      createNode("subtitle", {
        props: { value: "Identificación del Estudiante y Contacto", level: 2, align: "left" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("divider", {
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("input", {
        props: { label: "Nombre Completo del Estudiante", placeholder: "Apellidos y Nombres" },
        placement: { row: 4, column: 1, colSpan: 7, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Documento de Identidad", placeholder: "Tipo y Número de documento" },
        placement: { row: 4, column: 8, colSpan: 5, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Nombre del Acudiente / Tutor", placeholder: "Nombre del acudiente responsable" },
        placement: { row: 6, column: 1, colSpan: 7, rowSpan: 2 },
      }),
      createNode("input", {
        props: { label: "Teléfono de Contacto", placeholder: "Móvil / Fijo" },
        placement: { row: 6, column: 8, colSpan: 5, rowSpan: 2 },
      }),
    ],
  })

  // 3. Secuencia Didáctica (Inicio, Desarrollo, Cierre)
  const secuenciaNode = createNode("section", {
    props: { name: "Secuencia Didáctica de la Sesión", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 16 },
    children: [
      createNode("subtitle", {
        props: { value: "Momentos Pedagógicos de la Clase", level: 2, align: "left" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("textarea", {
        props: {
          label: "1. Momento Inicial: Exploración y conocimientos previos",
          placeholder: "Activación cognitiva, preguntas orientadoras, motivación y propósito de aprendizaje...",
          rows: 3,
        },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 4 },
      }),
      createNode("textarea", {
        props: {
          label: "2. Momento Central: Conceptualización y práctica pedagógica",
          placeholder: "Desarrollo temático, actividades individuales o colaborativas, modelamiento...",
          rows: 4,
        },
        placement: { row: 7, column: 1, colSpan: 12, rowSpan: 5 },
      }),
      createNode("textarea", {
        props: {
          label: "3. Momento de Cierre: Transferencia y síntesis formativa",
          placeholder: "Evaluación formativa, verificación de aprendizajes y compromisos...",
          rows: 3,
        },
        placement: { row: 12, column: 1, colSpan: 12, rowSpan: 4 },
      }),
    ],
  })

  // 4. Rúbrica de Criterios y Desempeños
  const rubricaNode = createNode("section", {
    props: { name: "Rúbrica de Valoración y Desempeños", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 15 },
    children: [
      createNode("subtitle", {
        props: { value: "Criterios y Desempeños de Valoración", level: 2, align: "left" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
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
          filasIniciales: 3,
          permitirAgregarFilas: true,
        },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 8 },
      }),
      createNode("textarea", {
        props: { label: "Retroalimentación Formativa y Recomendaciones", rows: 2 },
        placement: { row: 11, column: 1, colSpan: 12, rowSpan: 4 },
      }),
    ],
  })

  // 5. Firmas y Aprobaciones Institucionales
  const firmasNode = createNode("section", {
    props: { name: "Firmas de Conformidad y Visto Bueno", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 8 },
    children: [
      createNode("divider", {
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 1 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Docente Titular", cargo: "Responsable de Asignatura" },
          captura: { tipo: "dibujo", requerida: true },
          mostrarLinea: true,
        },
        placement: { row: 2, column: 1, colSpan: 6, rowSpan: 6 },
      }),
      createNode("signature", {
        props: {
          firmante: { nombre: "Coordinación Académica", cargo: "Visto Bueno Institucional" },
          captura: { tipo: "dibujo" },
          mostrarLinea: true,
        },
        placement: { row: 2, column: 7, colSpan: 6, rowSpan: 6 },
      }),
    ],
  })

  // 6. Ajustes Razonables (PIAR / Inclusión)
  const piarNode = createNode("section", {
    props: { name: "Ajustes Razonables y Flexibilización (PIAR)", columns: 12 },
    placement: { row: 1, column: 1, colSpan: 12, rowSpan: 10 },
    children: [
      createNode("subtitle", {
        props: { value: "Ajustes Curriculares Razonables (PIAR)", level: 2, align: "left" },
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 2 },
      }),
      createNode("textarea", {
        props: {
          label: "Descripción de Ajustes Pedagógicos y Apoyos Requeridos",
          placeholder: "Estrategias diversificadas, flexibilización de tiempos, recursos de apoyo...",
          rows: 3,
        },
        placement: { row: 3, column: 1, colSpan: 12, rowSpan: 4 },
      }),
      createNode("checkbox", {
        props: { label: "Se implementaron adaptaciones pedagógicas concertadas" },
        placement: { row: 7, column: 1, colSpan: 6, rowSpan: 2 },
      }),
      createNode("checkbox", {
        props: { label: "Se notificó y articuló con orientación escolar" },
        placement: { row: 7, column: 7, colSpan: 6, rowSpan: 2 },
      }),
    ],
  })

  return [
    {
      id: "sys_header_institucional",
      nanoId: "sec-header-institucional",
      nombre: "Encabezado Institucional (Header)",
      descripcion: "Título institucional, subtítulo descriptivo, separador y campos de docente, asignatura, grado y fecha.",
      scope: "system" as ComponentLibraryScope,
      category: "institutional" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: headerNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
    {
      id: "sys_datos_estudiante",
      nanoId: "sec-datos-estudiante",
      nombre: "Ficha de Identificación del Estudiante",
      descripcion: "Datos estructurados para estudiante, documento, acudiente y teléfono de contacto.",
      scope: "system" as ComponentLibraryScope,
      category: "academic" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: studentNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
    {
      id: "sys_secuencia_didactica",
      nanoId: "sec-secuencia-didactica",
      nombre: "Secuencia Didáctica (Inicio, Desarrollo, Cierre)",
      descripcion: "Estructura pedagógica en 3 momentos para planificar actividades y objetivos de la clase.",
      scope: "system" as ComponentLibraryScope,
      category: "academic" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: secuenciaNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
    {
      id: "sys_rubrica_evaluacion",
      nanoId: "sec-rubrica-evaluacion",
      nombre: "Rúbrica de Criterios y Desempeños",
      descripcion: "Matriz con 4 niveles de valoración (Bajo, Básico, Alto, Superior) y retroalimentación.",
      scope: "system" as ComponentLibraryScope,
      category: "academic" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: rubricaNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
    {
      id: "sys_firmas_aprobacion",
      nanoId: "sec-firmas-aprobacion",
      nombre: "Firmas de Conformidad y Aprobación",
      descripcion: "Espacio doble de firma formal para Docente Titular y Coordinación Académica.",
      scope: "system" as ComponentLibraryScope,
      category: "institutional" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: firmasNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
    {
      id: "sys_ajustes_piar",
      nanoId: "sec-ajustes-piar",
      nombre: "Ajustes Razonables (PIAR / Inclusión)",
      descripcion: "Zona para consignar adaptaciones curriculares y verificación de acompañamiento.",
      scope: "system" as ComponentLibraryScope,
      category: "academic" as ComponentLibraryCategory,
      organizationId: null,
      rootNode: piarNode,
      creadoPor: "Sistema Lenio",
      creadoEn: now,
      modificadoEn: now,
    },
  ]
}

export class ComponentLibraryStorageService {
  private static isBrowser(): boolean {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  }

  /**
   * Obtiene todos los items de la biblioteca (predeterminados del sistema + personalizados del usuario/organización).
   */
  static getItems(organizationId?: string, userId?: string): ComponentLibraryItem[] {
    const defaultSystem = createDefaultSystemLibrary()

    if (!this.isBrowser()) {
      return defaultSystem
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY_LIBRARY)
      let storedItems: ComponentLibraryItem[] = []

      if (raw) {
        storedItems = JSON.parse(raw)
      } else {
        // Primera vez: inicializamos el almacenamiento con los del sistema
        localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(defaultSystem))
        storedItems = defaultSystem
      }

      // Aseguramos que los items del sistema siempre estén presentes aunque el usuario haya modificado la lista
      const systemIds = new Set(defaultSystem.map((d) => d.id))
      const userCustomItems = storedItems.filter((i) => !systemIds.has(i.id))
      const combined = [...defaultSystem, ...userCustomItems]

      if (organizationId || userId) {
        return filtrarBibliotecaVisible(combined, organizationId || "org_1", userId || "docente")
      }

      return combined
    } catch (err) {
      console.error("Error reading component library from localStorage:", err)
      return defaultSystem
    }
  }

  /**
   * Guarda una nueva sección creada por el usuario en la biblioteca.
   */
  static saveItem(item: ComponentLibraryItem): ComponentLibraryItem {
    if (!this.isBrowser()) return item

    try {
      const currentItems = this.getItems()
      const existingIdx = currentItems.findIndex((i) => i.id === item.id)

      let updatedList: ComponentLibraryItem[]
      if (existingIdx >= 0) {
        updatedList = [...currentItems]
        updatedList[existingIdx] = { ...item, modificadoEn: new Date().toISOString() }
      } else {
        updatedList = [item, ...currentItems]
      }

      localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(updatedList))
      return item
    } catch (err) {
      console.error("Error saving component library item:", err)
      return item
    }
  }

  /**
   * Elimina una sección personalizada. Las secciones del sistema están protegidas y no pueden borrarse.
   */
  static deleteItem(id: string): boolean {
    if (!this.isBrowser()) return false

    try {
      const currentItems = this.getItems()
      const target = currentItems.find((i) => i.id === id)
      if (!target || target.scope === "system") {
        return false
      }

      const filtered = currentItems.filter((i) => i.id !== id)
      localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(filtered))
      return true
    } catch (err) {
      console.error("Error deleting component library item:", err)
      return false
    }
  }

  /**
   * Restaura la biblioteca a los valores por defecto del sistema.
   */
  static resetToDefaults(): void {
    if (!this.isBrowser()) return
    const defaultSystem = createDefaultSystemLibrary()
    localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(defaultSystem))
  }
}
