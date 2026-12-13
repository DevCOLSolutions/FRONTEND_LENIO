import { http, HttpResponse, delay } from "msw"
import {
  AreaOption,
  CurricularCatalogItem,
  CompleteOnboardingPayload,
  ProvisionCurricularPoliciesPayload,
} from "@/types/onboarding"

export const mockAvailableAreas: AreaOption[] = [
  {
    code: "MAT",
    name: "Matemáticas",
    description: "Estándares básicos de competencias y Derechos Básicos de Aprendizaje (DBA).",
    color: "#0284C7",
    icon: "calculator",
    documentCount: 1,
  },
  {
    code: "LEN",
    name: "Lengua Castellana",
    description: "Competencias comunicativas, comprensión lectora y producción textual (DBA).",
    color: "#8B5CF6",
    icon: "book-open",
    documentCount: 1,
  },
  {
    code: "CN",
    name: "Ciencias Naturales y Educación Ambiental",
    description: "Biología, Química, Física y pensamiento científico escolar (DBA).",
    color: "#10B981",
    icon: "atom",
    documentCount: 1,
  },
  {
    code: "CS",
    name: "Ciencias Sociales, Historia y Geografía",
    description: "Historia, Geografía, Constitución Política y Democracia.",
    color: "#F59E0B",
    icon: "globe",
    documentCount: 1,
  },
  {
    code: "ING",
    name: "Idioma Extranjero: Inglés",
    description: "Estándares básicos de competencia y programa nacional de bilingüismo.",
    color: "#EC4899",
    icon: "languages",
    documentCount: 1,
  },
  {
    code: "EF",
    name: "Educación Física, Recreación y Deportes",
    description: "Desarrollo motriz, hábitos saludables y recreación escolar.",
    color: "#EF4444",
    icon: "activity",
    documentCount: 1,
  },
  {
    code: "ART",
    name: "Educación Artística y Cultural",
    description: "Artes plásticas, música, teatro y apreciación cultural.",
    color: "#F97316",
    icon: "palette",
    documentCount: 1,
  },
  {
    code: "TEC",
    name: "Tecnología e Informática",
    description: "Pensamiento computacional, alfabetización digital e innovación.",
    color: "#06B6D4",
    icon: "laptop",
    documentCount: 1,
  },
  {
    code: "ETI",
    name: "Ética y Valores",
    description: "Formación ciudadana, convivencia y resolución pacífica de conflictos.",
    color: "#14B8A6",
    icon: "scale",
    documentCount: 1,
  },
  {
    code: "REL",
    name: "Educación Religiosa",
    description: "Fenomenología de la religión, sentido de vida y cultura.",
    color: "#6366F1",
    icon: "sparkles",
    documentCount: 1,
  },
  {
    code: "FIL",
    name: "Filosofía",
    description: "Pensamiento crítico, lógica, epistemología y argumentación.",
    color: "#64748B",
    icon: "brain",
    documentCount: 1,
  },
]

export const mockPolicyCatalog: CurricularCatalogItem[] = [
  {
    areaCode: "MAT",
    documentName: "Derechos Básicos de Aprendizaje - Matemáticas (Colombia).pdf",
    storageKey: "policies/co/matematicas_dba.pdf",
    estimatedSizeBytes: 3450000,
    description: "Lineamientos curriculares y Derechos Básicos de Aprendizaje (1° a 11°).",
    color: "#0284C7",
    icon: "calculator",
    country: "CO",
  },
  {
    areaCode: "LEN",
    documentName: "Lineamientos Curriculares y DBA de Lengua Castellana.pdf",
    storageKey: "policies/co/lenguaje_dba.pdf",
    estimatedSizeBytes: 4120000,
    description: "Competencias comunicativas, comprensión lectora y producción textual.",
    color: "#8B5CF6",
    icon: "book-open",
    country: "CO",
  },
  {
    areaCode: "CN",
    documentName: "Derechos Básicos de Aprendizaje - Ciencias Naturales (Colombia).pdf",
    storageKey: "policies/co/ciencias_naturales_dba.pdf",
    estimatedSizeBytes: 5200000,
    description: "Biología, Química, Física y pensamiento científico escolar.",
    color: "#10B981",
    icon: "atom",
    country: "CO",
  },
]

export const onboardingHandlers = [
  // 1. POST /api/v1/auth/complete-onboarding (country is required)
  http.post("/api/v1/auth/complete-onboarding", async ({ request }) => {
    await delay(180)
    const body = (await request.json()) as CompleteOnboardingPayload

    if (!body.country) {
      return HttpResponse.json(
        {
          success: false,
          message: "El campo country es estrictamente obligatorio.",
        },
        { status: 400 }
      )
    }

    return HttpResponse.json({
      success: true,
      data: {
        message: "Onboarding completed successfully.",
        primaryWorkspaceId: "DUTlRVSkJX3QNYZZqWi4C",
        user: {
          firstName: body.firstName,
          lastName: body.lastName,
          country: body.country,
          isOnboarded: true,
          primaryWorkspaceId: "DUTlRVSkJX3QNYZZqWi4C",
        },
      },
    })
  }),

  // 2. GET /api/v1/curriculum/available-areas
  http.get("/api/v1/curriculum/available-areas", async () => {
    await delay(150)
    return HttpResponse.json({
      data: mockAvailableAreas,
      isSuccess: true,
    })
  }),

  // 3. GET /api/v1/curriculum/policy-catalog
  http.get("/api/v1/curriculum/policy-catalog", async () => {
    await delay(150)
    return HttpResponse.json({
      data: mockPolicyCatalog,
      isSuccess: true,
    })
  }),

  // 4. POST /api/v1/curriculum/provision-policies
  http.post("/api/v1/curriculum/provision-policies", async ({ request }) => {
    await delay(350)
    const body = (await request.json()) as ProvisionCurricularPoliciesPayload
    const areaCodes = body.areaCodes || []

    const provisioned = mockAvailableAreas.filter((item) =>
      areaCodes.includes(item.code)
    )

    return HttpResponse.json({
      success: true,
      data: {
        message: "Políticas curriculares aprovisionadas exitosamente en el repositorio.",
        provisionedCount: provisioned.length,
        folderPath: "Política curricular Colombiana Vigente",
        areas: provisioned,
      },
    })
  }),
]
