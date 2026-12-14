import type { ClassPlan } from "@/types/planning"

const KEY_CONFIG = "lenio:planning:class-template"
const KEY_PLANS = "lenio:planning:plans"

function read<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback
    try {
        const raw = window.localStorage.getItem(key)
        return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
        return fallback
    }
}

function write(key: string, value: unknown) {
    window.localStorage.setItem(key, JSON.stringify(value))
}

/**
 * Persistencia local de las planeaciones (primero el frontend; luego pasa a la API).
 * Todo lo que se guarda aquí corresponde a lo que después serán endpoints del backend.
 */
export class PlanningStorageService {
    /** Formato de planeación elegido para cada clase. */
    static getClassTemplateId(classId: string): string | null {
        return read<Record<string, string>>(KEY_CONFIG, {})[classId] ?? null
    }

    static setClassTemplateId(classId: string, templateId: string | null) {
        const all = read<Record<string, string>>(KEY_CONFIG, {})
        if (templateId) all[classId] = templateId
        else delete all[classId]
        write(KEY_CONFIG, all)
    }

    static getPlans(classId?: string): ClassPlan[] {
        const all = read<ClassPlan[]>(KEY_PLANS, [])
        return classId ? all.filter((p) => p.classId === classId) : all
    }

    static getPlan(planId: string): ClassPlan | null {
        return this.getPlans().find((p) => p.id === planId) ?? null
    }

    static createPlan(input: Pick<ClassPlan, "classId" | "templateId" | "versionId" | "title" | "periodId" | "periodName">): ClassPlan {
        const now = new Date().toISOString()
        const plan: ClassPlan = {
            ...input,
            id: crypto.randomUUID(),
            status: "pendiente",
            values: {},
            createdAt: now,
            updatedAt: now,
        }
        write(KEY_PLANS, [...this.getPlans(), plan])
        return plan
    }

    static updatePlan(planId: string, changes: Partial<Omit<ClassPlan, "id" | "classId">>): ClassPlan | null {
        let updated: ClassPlan | null = null
        const next = this.getPlans().map((p) => {
            if (p.id !== planId) return p
            updated = { ...p, ...changes, updatedAt: new Date().toISOString() }
            return updated
        })
        write(KEY_PLANS, next)
        return updated
    }

    static deletePlan(planId: string) {
        write(
            KEY_PLANS,
            this.getPlans().filter((p) => p.id !== planId)
        )
    }
}
