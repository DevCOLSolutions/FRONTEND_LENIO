import { create } from "zustand"
import { CourseGroup } from "@/types/academic-hierarchy"

interface CourseStore {
    active: CourseGroup | null
    setActive: (course: CourseGroup | null) => void
}

export const useCourseStore = create<CourseStore>((set) => ({
    active: null,
    setActive: (course) => set({ active: course }),
}))
