import { Briefcase, Book, School, Home, Star, Folder, BookOpen, GraduationCap, Building2, Users, Globe, Heart } from "lucide-react"

export type WorkspaceIconType = "emoji" | "lucide"

export interface WorkspaceIcon {
    id: string
    type: WorkspaceIconType
    value: string
    label: string
}

export const lenioIcons: WorkspaceIcon[] = [
    // Lucide
    { id: "briefcase", type: "lucide", value: "Briefcase", label: "Maletín" },
    { id: "book", type: "lucide", value: "Book", label: "Libro" },
    { id: "school", type: "lucide", value: "School", label: "Escuela" },
    { id: "home", type: "lucide", value: "Home", label: "Casa" },
    { id: "star", type: "lucide", value: "Star", label: "Estrella" },
    { id: "folder", type: "lucide", value: "Folder", label: "Carpeta" },
    { id: "book-open", type: "lucide", value: "BookOpen", label: "Libro abierto" },
    { id: "graduation", type: "lucide", value: "GraduationCap", label: "Graduación" },
    { id: "building", type: "lucide", value: "Building2", label: "Institución" },
    { id: "users", type: "lucide", value: "Users", label: "Grupo" },
    { id: "globe", type: "lucide", value: "Globe", label: "Global" },
    { id: "heart", type: "lucide", value: "Heart", label: "Favorito" },

    // Emojis
    { id: "emoji-rocket", type: "emoji", value: "🚀", label: "Cohete" },
    { id: "emoji-school", type: "emoji", value: "🏫", label: "Colegio" },
    { id: "emoji-book", type: "emoji", value: "📚", label: "Libros" },
    { id: "emoji-pencil", type: "emoji", value: "✏️", label: "Lápiz" },
    { id: "emoji-star", type: "emoji", value: "⭐", label: "Estrella" },
    { id: "emoji-globe", type: "emoji", value: "🌍", label: "Mundo" },
    { id: "emoji-art", type: "emoji", value: "🎨", label: "Arte" },
    { id: "emoji-science", type: "emoji", value: "🔬", label: "Ciencia" },
    { id: "emoji-math", type: "emoji", value: "📐", label: "Matemáticas" },
    { id: "emoji-music", type: "emoji", value: "🎵", label: "Música" },
    { id: "emoji-sport", type: "emoji", value: "⚽", label: "Deporte" },
    { id: "emoji-heart", type: "emoji", value: "❤️", label: "Corazón" },
]

export const lucideIconMap: Record<string, React.ElementType> = {
    Briefcase,
    Book,
    School,
    Home,
    Star,
    Folder,
    BookOpen,
    GraduationCap,
    Building2,
    Users,
    Globe,
    Heart,
}