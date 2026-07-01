import { create } from "zustand"
import { ModalType, ModalData } from "@/types/modals"

interface ModalStore {
    type: ModalType
    data: ModalData
    open: (type: ModalType, data?: ModalData) => void
    close: () => void
}

export const useModalStore = create<ModalStore>((set) => ({
    type: null,
    data: {},
    open: (type, data = {}) => set({ type, data }),
    close: () => set({ type: null, data: {} }),
}))