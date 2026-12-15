import { create } from "zustand"
import { DEFAULT_CLASS_ICON_ID } from "@/lib/icon-catalog/emoji-catalog"
import { OnboardingFormData } from "@/types/onboarding"

interface OnboardingStore {
  currentStep: number
  formData: OnboardingFormData
  updateFormData: (partial: Partial<OnboardingFormData>) => void
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  reset: () => void
}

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

  // Paso 2: Currículo
  selectedAreaCodes: ["MAT", "LEN", "CN", "CS", "ING"],

  // Paso 3: Primera Clase
  className: "Matemáticas 10°A",
  classGradeLevel: "10° Grado",
  classColor: "#3B82F6",
  classIcon: DEFAULT_CLASS_ICON_ID,
  classDescription: "Curso lectivo 2026",
  skipClass: false,
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  currentStep: 1,
  formData: INITIAL_FORM_DATA,
  updateFormData: (partial) =>
    set((state) => ({
      formData: {
        ...state.formData,
        ...partial,
      },
    })),
  setStep: (currentStep) => set({ currentStep }),
  nextStep: () => set((state) => ({ currentStep: Math.min(4, state.currentStep + 1) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),
  reset: () =>
    set({
      currentStep: 1,
      formData: INITIAL_FORM_DATA,
    }),
}))
