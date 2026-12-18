import { create } from "zustand"
import { DEFAULT_CLASS_ICON_ID } from "@/lib/icon-catalog/emoji-catalog"
import { OnboardingFormData } from "@/types/onboarding"

/** Pasos: 1 bienvenida, 2 perfil, 3 áreas, 4 año escolar, 5 espacio, 6 primera experiencia. */
interface OnboardingStore {
  currentStep: number
  /** Solo revisión en desarrollo: los pasos no llaman al servidor. */
  preview: boolean
  formData: OnboardingFormData
  updateFormData: (partial: Partial<OnboardingFormData>) => void
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  reset: () => void
}

const LAST_STEP = 6

const DEFAULT_TIMEZONE =
  typeof Intl !== "undefined"
    ? Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Bogota"
    : "America/Bogota"

const INITIAL_FORM_DATA: OnboardingFormData = {
  // Paso 1: Perfil
  firstName: "",
  lastName: "",
  password: "",

  // Configuración base de país
  workspaceType: 1,
  workspaceName: "Mi Espacio Docente",
  country: "CO",
  timezone: DEFAULT_TIMEZONE,
  currency: "COP",

  // Año escolar
  academicYearSkipped: false,

  // Paso 2: Currículo
  selectedAreaCodes: [],
  selectedAreaNames: [],
  areasSkipped: false,

  // Paso 3: Primera Clase
  className: "",
  classGradeLevel: "10° Grado",
  classColor: "#3B82F6",
  classIcon: DEFAULT_CLASS_ICON_ID,
  classDescription: "",
  skipClass: false,
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  currentStep: 1,
  preview: false,
  formData: INITIAL_FORM_DATA,
  updateFormData: (partial) =>
    set((state) => ({
      formData: {
        ...state.formData,
        ...partial,
      },
    })),
  setStep: (currentStep) => set({ currentStep }),
  nextStep: () => set((state) => ({ currentStep: Math.min(LAST_STEP, state.currentStep + 1) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),
  reset: () =>
    set({
      currentStep: 1,
      formData: INITIAL_FORM_DATA,
    }),
}))
