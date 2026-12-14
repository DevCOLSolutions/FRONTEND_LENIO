import { nanoid } from "nanoid"
import type { TemplateKind } from "@/types/builderTemplate/template"

const STORAGE_KEY = "lenio_lab_conversations_v1"
const EMPTY: LabConversation[] = []

/** Una conversación con el asistente de Lenio Lab y el documento al que llegó. */
export interface LabConversation {
    id: string
    title: string
    /** Lo que se le pidió al asistente. */
    prompt: string
    kind: TemplateKind | null
    model: string
    skills: string[]
    attachments: string[]
    /** nanoId del documento que se creó a partir de la conversación. */
    documentNanoId: string
    pinned?: boolean
    createdAt: string
    updatedAt: string
}

const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cached: LabConversation[] = EMPTY

function isBrowser() {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function write(list: LabConversation[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    listeners.forEach((listener) => listener())
}

function read(): LabConversation[] {
    return [...LabConversationStorageService.getSnapshot()]
}

export class LabConversationStorageService {
    /** Para `useSyncExternalStore`: devuelve siempre la misma referencia mientras no haya cambios. */
    static getSnapshot(): LabConversation[] {
        if (!isBrowser()) return EMPTY
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw === cachedRaw) return cached
        cachedRaw = raw
        try {
            cached = raw ? (JSON.parse(raw) as LabConversation[]) : EMPTY
        } catch {
            cached = EMPTY
        }
        return cached
    }

    static getServerSnapshot(): LabConversation[] {
        return EMPTY
    }

    static subscribe(listener: () => void) {
        listeners.add(listener)
        window.addEventListener("storage", listener)
        return () => {
            listeners.delete(listener)
            window.removeEventListener("storage", listener)
        }
    }

    static add(data: Omit<LabConversation, "id" | "createdAt" | "updatedAt">): LabConversation {
        const now = new Date().toISOString()
        const conversation: LabConversation = { ...data, id: nanoid(10), createdAt: now, updatedAt: now }
        write([conversation, ...read()])
        return conversation
    }

    static rename(id: string, title: string) {
        write(read().map((c) => (c.id === id ? { ...c, title, updatedAt: new Date().toISOString() } : c)))
    }

    static togglePin(id: string) {
        write(read().map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)))
    }

    static remove(id: string) {
        write(read().filter((c) => c.id !== id))
    }

    static clear() {
        write([])
    }
}
