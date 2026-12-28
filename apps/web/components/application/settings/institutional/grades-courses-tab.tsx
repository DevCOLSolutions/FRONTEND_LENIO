"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams } from "next/navigation"
import {
    Plus,
    Search,
    Layers,
    Trash2,
    Loader2,
    Pencil,
    ChevronDown,
    SlidersHorizontal,
    Sparkles,
    Check,
    MoreHorizontal,
} from "lucide-react"
import { GradeEditDialog } from "./grade-edit-dialog"
import { cn } from "@workspace/ui/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from "@workspace/ui/components/collapsible"
import { useQueryClient } from "@tanstack/react-query"
import {
    useAcademicGrades,
    useCreateAcademicGrade,
    useDeleteAcademicGrade,
    useBulkCreateAcademicGrades,
} from "@/hooks/academic/use-academic-hierarchy"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useUpdateWorkspace } from "@/hooks/workspace/use-update-workspace"
import { sileo } from "sileo"
import {
    EducationalStage,
    AcademicGrade,
    CreateAcademicGradePayload,
} from "@/types/academic-hierarchy"

// Niveles oficiales del sistema educativo colombiano (Ley 115)
export interface ColombianLevelConfig {
    id: ColombianLevelKey
    stage: EducationalStage
    label: string
    description: string
    defaultOrderStart: number
}

export type ColombianLevelKey = "preschool" | "primary" | "secondary" | "middle"

export const COLOMBIAN_EDUCATIONAL_LEVELS: ColombianLevelConfig[] = [
    {
        id: "preschool",
        stage: "EarlyChildhood",
        label: "Preescolar",
        description: "Educación inicial: párvulos, pre-jardín, jardín y transición (0°)",
        defaultOrderStart: 0,
    },
    {
        id: "primary",
        stage: "Primary",
        label: "Básica Primaria",
        description: "Cinco grados de formación básica: 1° a 5°",
        defaultOrderStart: 1,
    },
    {
        id: "secondary",
        stage: "Secondary",
        label: "Básica Secundaria",
        description: "Cuatro grados de formación secundaria: 6° a 9°",
        defaultOrderStart: 6,
    },
    {
        id: "middle",
        stage: "HighSchool",
        label: "Educación Media",
        description: "Dos grados de formación vocacional: 10° y 11°",
        defaultOrderStart: 10,
    },
]

export interface LevelTemplateConfig {
    levelId: ColombianLevelKey
    stage: EducationalStage
    levelName: string
    grades: CreateAcademicGradePayload[]
}

// Plantillas oficiales colombianas organizadas por nivel educativo
// Pre-jardín (-2), Jardín (-1), Transición (0) para que Primero quede estrictamente con 1
export const COLOMBIAN_LEVEL_TEMPLATES: Record<ColombianLevelKey, LevelTemplateConfig> = {
    preschool: {
        levelId: "preschool",
        stage: "EarlyChildhood",
        levelName: "Preescolar",
        grades: [
            {
                name: "Pre-jardín",
                shortCode: "PJ",
                stage: "EarlyChildhood",
                order: 0,
                description: "Educación inicial preescolar (3 años)",
            },
            {
                name: "Jardín",
                shortCode: "J",
                stage: "EarlyChildhood",
                order: 1,
                description: "Educación preescolar jardín (4 años)",
            },
            {
                name: "Transición",
                shortCode: "TR",
                stage: "EarlyChildhood",
                order: 2,
                description: "Grado obligatorio de transición preescolar (5 años)",
            },
        ],
    },
    primary: {
        levelId: "primary",
        stage: "Primary",
        levelName: "Básica Primaria",
        grades: [
            {
                name: "Primero",
                shortCode: "1°",
                stage: "Primary",
                order: 1,
                description: "Primer grado de educación básica primaria",
            },
            {
                name: "Segundo",
                shortCode: "2°",
                stage: "Primary",
                order: 2,
                description: "Segundo grado de educación básica primaria",
            },
            {
                name: "Tercero",
                shortCode: "3°",
                stage: "Primary",
                order: 3,
                description: "Tercer grado de educación básica primaria",
            },
            {
                name: "Cuarto",
                shortCode: "4°",
                stage: "Primary",
                order: 4,
                description: "Cuarto grado de educación básica primaria",
            },
            {
                name: "Quinto",
                shortCode: "5°",
                stage: "Primary",
                order: 5,
                description: "Quinto grado de educación básica primaria",
            },
        ],
    },
    secondary: {
        levelId: "secondary",
        stage: "Secondary",
        levelName: "Básica Secundaria",
        grades: [
            {
                name: "Sexto",
                shortCode: "6°",
                stage: "Secondary",
                order: 6,
                description: "Sexto grado de educación básica secundaria",
            },
            {
                name: "Séptimo",
                shortCode: "7°",
                stage: "Secondary",
                order: 7,
                description: "Séptimo grado de educación básica secundaria",
            },
            {
                name: "Octavo",
                shortCode: "8°",
                stage: "Secondary",
                order: 8,
                description: "Octavo grado de educación básica secundaria",
            },
            {
                name: "Noveno",
                shortCode: "9°",
                stage: "Secondary",
                order: 9,
                description: "Noveno grado de educación básica secundaria",
            },
        ],
    },
    middle: {
        levelId: "middle",
        stage: "HighSchool",
        levelName: "Educación Media",
        grades: [
            {
                name: "Décimo",
                shortCode: "10°",
                stage: "HighSchool",
                order: 10,
                description: "Décimo grado de educación media vocacional",
            },
            {
                name: "Once",
                shortCode: "11°",
                stage: "HighSchool",
                order: 11,
                description: "Undécimo grado de educación media vocacional",
            },
        ],
    },
}

const STAGE_LABELS: Record<string, string> = {
    EarlyChildhood: "Preescolar",
    Preschool: "Preescolar",
    Primary: "Básica Primaria",
    Secondary: "Básica Secundaria",
    HighSchool: "Educación Media",
    Middle: "Educación Media",
    HigherEducation: "Superior",
    Higher: "Superior",
    Other: "Otros",
}

const STAGE_TO_LEVEL_ID: Record<string, ColombianLevelKey> = {
    EarlyChildhood: "preschool",
    Preschool: "preschool",
    Primary: "primary",
    Secondary: "secondary",
    HighSchool: "middle",
    Middle: "middle",
}

export function GradesCoursesTab() {
    const queryClient = useQueryClient()
    const { nanoId } = useParams<{ nanoId: string }>()

    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const targetWsId = nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    // Filtros de búsqueda
    const [searchGrade, setSearchGrade] = useState("")
    const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>("all")

    // Estado de apertura de los collapsibles por nivel (por defecto solo el primero abierto)
    const [openLevels, setOpenLevels] = useState<Record<string, boolean>>({})

    // Modals
    const [isGradeModalOpen, setIsGradeModalOpen] = useState(false)
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
    const [selectedTemplateTab, setSelectedTemplateTab] = useState<ColombianLevelKey>("primary")
    const [gradeToDelete, setGradeToDelete] = useState<AcademicGrade | null>(null)
    const [gradeToEdit, setGradeToEdit] = useState<AcademicGrade | null>(null)
    const [isPermanentDelete, setIsPermanentDelete] = useState(true)

    // Formulario de grado individual
    const [gradeName, setGradeName] = useState("")
    const [gradeShortCode, setGradeShortCode] = useState("")
    const [gradeStage, setGradeStage] = useState<EducationalStage>("Primary")
    const [gradeOrder, setGradeOrder] = useState<number>(1)
    const [gradeDesc, setGradeDesc] = useState("")

    // Consultas API
    const {
        data: apiGrades = [],
        isLoading: isLoadingGrades,
    } = useAcademicGrades(false, targetWsId)

    // Lista oficial de grados configurados en la institución
    const grades = useMemo(() => {
        return (apiGrades || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }, [apiGrades])

    const isLoading = isLoadingGrades && grades.length === 0

    // Mutaciones
    const createGradeMutation = useCreateAcademicGrade()
    const deleteGradeMutation = useDeleteAcademicGrade()
    const bulkCreateGradesMutation = useBulkCreateAcademicGrades()

    // Abrir modal de creación con nivel predefinido
    const handleOpenCreateGrade = (stage?: EducationalStage) => {
        const targetStage = stage || "Primary"
        setGradeStage(targetStage)

        // Asignar sugerencia de orden según el nivel
        const levelConfig = COLOMBIAN_EDUCATIONAL_LEVELS.find((l) => l.stage === targetStage)
        const existingInStage = grades.filter((g) => g.stage === targetStage)
        if (existingInStage.length > 0) {
            const maxOrder = Math.max(...existingInStage.map((g) => g.order ?? 0))
            setGradeOrder(maxOrder + 1)
        } else {
            setGradeOrder(levelConfig?.defaultOrderStart ?? 1)
        }

        setGradeName("")
        setGradeShortCode("")
        setGradeDesc("")
        setIsGradeModalOpen(true)
    }

    // Guardar nuevo grado
    const handleSaveGrade = async () => {
        if (!gradeName.trim()) {
            sileo.error({
                title: "Campo requerido",
                description: "El nombre del grado no puede estar vacío.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        try {
            await createGradeMutation.mutateAsync({
                name: gradeName.trim(),
                order: Number(gradeOrder) || 1,
                shortCode: gradeShortCode.trim() || undefined,
                stage: gradeStage,
                description: gradeDesc.trim() || undefined,
            })
            setIsGradeModalOpen(false)
            setGradeName("")
            setGradeShortCode("")
            setGradeDesc("")
        } catch {
            // El error es gestionado por la mutación
        }
    }

    // Confirmar eliminación de grado
    const handleConfirmDeleteGrade = async () => {
        if (!gradeToDelete) return
        try {
            await deleteGradeMutation.mutateAsync({
                gradeId: gradeToDelete.id,
                permanent: isPermanentDelete,
            })
            setGradeToDelete(null)
            setIsPermanentDelete(true)
        } catch {
            // Manejado en la mutación
        }
    }

    // Cargar plantilla oficial de un nivel específico
    const handleApplyLevelTemplate = async (levelKey: ColombianLevelKey) => {
        const template = COLOMBIAN_LEVEL_TEMPLATES[levelKey]
        if (!template) return

        // Filtrar grados que ya existen por nombre
        const existingNames = new Set(grades.map((g) => g.name.toLowerCase().trim()))
        const gradesToCreate = template.grades.filter(
            (g) => !existingNames.has(g.name.toLowerCase().trim())
        )

        if (gradesToCreate.length === 0) {
            sileo.info({
                title: "Grados al día",
                description: `Todos los grados de ${template.levelName} ya se encuentran registrados.`,
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        try {
            await bulkCreateGradesMutation.mutateAsync(gradesToCreate)
            sileo.success({
                title: "Plantilla aplicada",
                description: `Se han configurado los grados de ${template.levelName} exitosamente.`,
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            setIsTemplateModalOpen(false)
        } catch {
            // Manejado en la mutación
        }
    }

    // Agrupar grados por nivel educativo
    const gradesByLevel = useMemo(() => {
        const map: Record<ColombianLevelKey, AcademicGrade[]> = {
            preschool: [],
            primary: [],
            secondary: [],
            middle: [],
        }

        const q = searchGrade.trim().toLowerCase()

        grades.forEach((g) => {
            const levelKey = STAGE_TO_LEVEL_ID[g.stage] || "secondary"

            // Filtro por texto de búsqueda
            if (q) {
                const matches =
                    g.name.toLowerCase().includes(q) ||
                    (g.shortCode && g.shortCode.toLowerCase().includes(q)) ||
                    (g.description && g.description.toLowerCase().includes(q))
                if (!matches) return
            }

            if (map[levelKey]) {
                map[levelKey].push(g)
            }
        })

        // Ordenar dentro de cada nivel por su orden oficial
        Object.keys(map).forEach((k) => {
            const key = k as ColombianLevelKey
            map[key].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        })

        return map
    }, [grades, searchGrade])

    // Niveles visibles según el filtro seleccionado
    const visibleLevels = useMemo(() => {
        if (selectedLevelFilter === "all") {
            return COLOMBIAN_EDUCATIONAL_LEVELS
        }
        return COLOMBIAN_EDUCATIONAL_LEVELS.filter((l) => l.id === selectedLevelFilter)
    }, [selectedLevelFilter])

    // Expandir automáticamente si hay una búsqueda activa
    useEffect(() => {
        if (searchGrade.trim()) {
            setOpenLevels({
                preschool: true,
                primary: true,
                secondary: true,
                middle: true,
            })
        }
    }, [searchGrade])

    const totalGradesCount = grades.length

    return (
        <div className="space-y-6">
            {/* Barra de filtros, búsqueda y acciones */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 items-center w-full sm:w-auto flex-1">



                    <div className="relative w-64 max-w-full">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                        <Input
                            value={searchGrade}
                            onChange={(e) => setSearchGrade(e.target.value)}
                            placeholder="Buscar grado..."
                            className="pl-8 pr-2 bg-background"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">

                        <Select value={selectedLevelFilter} onValueChange={setSelectedLevelFilter}>
                            <SelectTrigger className="w-full sm:w-48 bg-card">
                                <SelectValue placeholder="Filtrar por nivel" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todos los niveles
                                </SelectItem>
                                {COLOMBIAN_EDUCATIONAL_LEVELS.map((lvl) => (
                                    <SelectItem key={lvl.id} value={lvl.id} className="text-xs">
                                        {lvl.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Button
                        variant="secondary"
                        onClick={() => setIsTemplateModalOpen(true)}
                        className=""
                    >
                        Plantillas oficiales
                    </Button>

                    <Button
                        onClick={() => handleOpenCreateGrade()}
                        className=""
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo grado
                    </Button>
                </div>
            </div>

            {/* Lista de niveles educativos organizados como Collapsibles */}
            <div className="space-y-4">
                {visibleLevels.map((lvl, index) => {
                    const levelGrades = gradesByLevel[lvl.id] || []
                    const isOpen = openLevels[lvl.id] ?? (index === 0)
                    const hasGrades = levelGrades.length > 0

                    return (
                        <Collapsible
                            key={lvl.id}
                            open={isOpen}
                            onOpenChange={(open) =>
                                setOpenLevels((prev) => ({ ...prev, [lvl.id]: open }))
                            }
                            className="rounded-lg border border-border bg-card overflow-hidden transition-all shadow-xs"
                        >
                            {/* Header del Collapsible */}
                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20 hover:bg-muted/40 transition-colors border-b border-border/60">
                                <CollapsibleTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center gap-3 text-left flex-1 select-none focus:outline-hidden"
                                    >
                                        <div
                                            className={cn(
                                                "h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground transition-transform duration-200",
                                                isOpen ? "rotate-180" : ""
                                            )}
                                        >
                                            <ChevronDown className="h-4 w-4" />
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-md  text-foreground">
                                                    {lvl.label}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className=""
                                                >
                                                    {levelGrades.length}{" "}
                                                    {levelGrades.length === 1 ? "grado" : "grados"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </button>
                                </CollapsibleTrigger>


                            </div>

                            {/* Contenido del Collapsible: Tabla de grados del nivel */}
                            <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                                {hasGrades ? (
                                    <div className="overflow-x-auto p-4">
                                        <div className="border rounded-lg overflow-hidden text-xs">
                                            <Table className="">
                                                <TableHeader className="">
                                                    <TableRow className="bg-muted/20 hover:bg-muted/20 border-b border-border">
                                                        <TableHead className="w-16 text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                                            #
                                                        </TableHead>
                                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                                            Grado
                                                        </TableHead>
                                                        <TableHead className="w-32 text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                                            Código
                                                        </TableHead>
                                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                                            Descripción
                                                        </TableHead>
                                                        <TableHead className="w-24 text-right text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3 pr-4">
                                                            Opciones
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {levelGrades.map((grade) => (
                                                        <TableRow
                                                            key={grade.id}
                                                            className="hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0"
                                                        >
                                                            <TableCell className="text-xs font-mono text-muted-foreground">
                                                                {grade.order ?? "—"}
                                                            </TableCell>
                                                            <TableCell className="text-xs font-medium text-foreground">
                                                                {grade.name}
                                                            </TableCell>
                                                            <TableCell>
                                                                {grade.shortCode ? (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="text-[11px] font-mono px-1.5 py-0 rounded"
                                                                    >
                                                                        {grade.shortCode}
                                                                    </Badge>
                                                                ) : (
                                                                    <span className="text-xs text-muted-foreground">—</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                                                                {grade.description || "—"}
                                                            </TableCell>
                                                            <TableCell className="text-right py-3 pr-4">
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="size-8 p-0 text-muted-foreground hover:text-foreground"
                                                                        >
                                                                            <MoreHorizontal className="size-4" />
                                                                            <span className="sr-only">Opciones</span>
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end">
                                                                        <DropdownMenuItem
                                                                            onClick={() => setGradeToEdit(grade)}
                                                                            className="text-xs gap-2 cursor-pointer"
                                                                        >
                                                                            <Pencil className="size-3.5 text-muted-foreground" />
                                                                            <span>Editar</span>
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onClick={() => setGradeToDelete(grade)}
                                                                            className="text-xs gap-2 text-destructive focus:text-destructive cursor-pointer"
                                                                        >
                                                                            <Trash2 className="size-3.5" />
                                                                            <span>Eliminar</span>
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                ) : isLoading ? (
                                    <div className="p-4 space-y-2">
                                        <Skeleton className="h-8 w-full rounded" />
                                        <Skeleton className="h-8 w-full rounded" />
                                    </div>
                                ) : (
                                    /* Estado vacío dentro del nivel */
                                    <div className="p-8 text-center flex flex-col items-center justify-center bg-muted/5">
                                        <p className="text-xs text-muted-foreground mb-4">
                                            Aún no hay grados registrados en {lvl.label}.
                                        </p>
                                        <div className="flex items-center gap-2 flex-wrap justify-center">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleApplyLevelTemplate(lvl.id)}
                                                disabled={bulkCreateGradesMutation.isPending}
                                                className="h-8 gap-1.5 text-xs"
                                            >
                                                Cargar plantilla oficial ({lvl.label})
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={() => handleOpenCreateGrade(lvl.stage)}
                                                className="h-8 gap-1.5 text-xs"
                                            >
                                                <Plus className="h-3 w-3" />
                                                Crear grado manualmente
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CollapsibleContent>
                        </Collapsible>
                    )
                })}
            </div>

            {/* Modal: Crear Grado Individual */}
            <Dialog open={isGradeModalOpen} onOpenChange={setIsGradeModalOpen}>
                <DialogContent className="sm:max-w-md rounded-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">Crear nuevo grado</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Agrega un grado a la estructura curricular institucional.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Nivel educativo</Label>
                            <Select
                                value={gradeStage}
                                onValueChange={(val: EducationalStage) => setGradeStage(val)}
                            >
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Selecciona un nivel" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="EarlyChildhood" className="text-xs">
                                        Preescolar
                                    </SelectItem>
                                    <SelectItem value="Primary" className="text-xs">
                                        Básica Primaria
                                    </SelectItem>
                                    <SelectItem value="Secondary" className="text-xs">
                                        Básica Secundaria
                                    </SelectItem>
                                    <SelectItem value="HighSchool" className="text-xs">
                                        Educación Media
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Nombre del grado *</Label>
                            <Input
                                placeholder="Ej. Primero, Sexto, Décimo..."
                                value={gradeName}
                                onChange={(e) => setGradeName(e.target.value)}
                                className=""
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Código corto</Label>
                                <Input
                                    placeholder="Ej. 1°, 6°, PJ..."
                                    value={gradeShortCode}
                                    onChange={(e) => setGradeShortCode(e.target.value)}
                                    className=""
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Orden secuencial</Label>
                                <Input
                                    type="number"
                                    value={gradeOrder}
                                    onChange={(e) => setGradeOrder(parseInt(e.target.value, 10) || 0)}
                                    className="font-mono"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Descripción (opcional)</Label>
                            <Input
                                placeholder="Breve descripción o propósitos del grado"
                                value={gradeDesc}
                                onChange={(e) => setGradeDesc(e.target.value)}
                                className=""
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsGradeModalOpen(false)}
                            className="h-8 text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleSaveGrade}
                            disabled={createGradeMutation.isPending}
                            className="h-8 text-xs font-medium"
                        >
                            {createGradeMutation.isPending ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar grado"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal: Edición completa del grado */}
            {gradeToEdit && (
                <GradeEditDialog
                    open={!!gradeToEdit}
                    onOpenChange={(open) => {
                        if (!open) setGradeToEdit(null)
                    }}
                    grade={gradeToEdit}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
                        queryClient.invalidateQueries({ queryKey: ["curriculum"] })
                    }}
                    onDeleted={() => {
                        setGradeToEdit(null)
                        queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
                        queryClient.invalidateQueries({ queryKey: ["curriculum"] })
                    }}
                />
            )}

            {/* Modal: Confirmación de Eliminación */}
            <Dialog open={!!gradeToDelete} onOpenChange={(open) => !open && setGradeToDelete(null)}>
                <DialogContent className="sm:max-w-md rounded-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold text-destructive flex items-center gap-2">
                            <Trash2 className="h-4 w-4" />
                            Eliminar grado académico
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            ¿Estás seguro de que deseas eliminar el grado{" "}
                            <span className="font-semibold text-foreground">
                                {gradeToDelete?.name}
                            </span>
                            ?
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-3">
                        <div className="rounded-md bg-muted/40 p-3 border border-border/60 text-xs text-muted-foreground space-y-1">
                            <p>
                                El grado se eliminará de forma definitiva. Si tiene estudiantes matriculados
                                no se podrá eliminar; en ese caso desactívalo desde sus ajustes.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setGradeToDelete(null)}
                            className="h-8 text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleConfirmDeleteGrade}
                            disabled={deleteGradeMutation.isPending}
                            className="h-8 text-xs font-medium"
                        >
                            {deleteGradeMutation.isPending ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                    Eliminando...
                                </>
                            ) : (
                                "Confirmar eliminación"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal: Plantillas Oficiales Colombianas */}
            <Dialog open={isTemplateModalOpen} onOpenChange={setIsTemplateModalOpen}>
                <DialogContent className="sm:min-w-lg rounded-lg">
                    <DialogHeader>
                        <DialogTitle className="">
                            Plantillas oficiales por nivel educativo
                        </DialogTitle>
                        <DialogDescription className="">
                            Carga los grados oficiales según la Ley General de Educación de Colombia (Ley 115).
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        {/* Selector de pestañas por nivel */}
                        <div className="flex items-center gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/60 overflow-x-auto">
                            {COLOMBIAN_EDUCATIONAL_LEVELS.map((lvl) => (
                                <button
                                    key={lvl.id}
                                    type="button"
                                    onClick={() => setSelectedTemplateTab(lvl.id)}
                                    className={cn(
                                        "flex-1 text-xs py-1.5 px-3 rounded-md font-medium transition-colors whitespace-nowrap",
                                        selectedTemplateTab === lvl.id
                                            ? "bg-card text-foreground shadow-xs border border-border/40"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {lvl.label}
                                </button>
                            ))}
                        </div>

                        {/* Detalle de la plantilla seleccionada */}
                        {(() => {
                            const template = COLOMBIAN_LEVEL_TEMPLATES[selectedTemplateTab]
                            if (!template) return null

                            const existingNames = new Set(grades.map((g) => g.name.toLowerCase().trim()))

                            return (
                                <div className="space-y-3">
                                    <div className="border border-border rounded-lg p-3 bg-muted/10 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-foreground">
                                                Grados incluidos en {template.levelName}:
                                            </span>
                                            <span className="text-[11px] text-muted-foreground">
                                                {template.grades.length} grados
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {template.grades.map((g) => {
                                                const alreadyExists = existingNames.has(
                                                    g.name.toLowerCase().trim()
                                                )
                                                return (
                                                    <div
                                                        key={g.name}
                                                        className={cn(
                                                            "flex items-center justify-between p-2 rounded-md border text-xs",
                                                            alreadyExists
                                                                ? "bg-muted/40 border-border/40 text-muted-foreground"
                                                                : "bg-card border-border text-foreground font-medium"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-[11px] text-muted-foreground">
                                                                {g.order}
                                                            </span>
                                                            <span>{g.name}</span>
                                                            {g.shortCode && (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-[10px] px-1 py-0"
                                                                >
                                                                    {g.shortCode}
                                                                </Badge>
                                                            )}
                                                        </div>

                                                        {alreadyExists && (
                                                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                                                <Check className="h-3 w-3 text-emerald-600" />
                                                                Existente
                                                            </span>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )
                        })()}
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsTemplateModalOpen(false)}
                            className=" "
                        >
                            Cerrar
                        </Button>
                        <Button
                            onClick={() => handleApplyLevelTemplate(selectedTemplateTab)}
                            disabled={bulkCreateGradesMutation.isPending}
                            className=""
                        >
                            {bulkCreateGradesMutation.isPending ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    Cargando...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                                    Cargar grados de {COLOMBIAN_LEVEL_TEMPLATES[selectedTemplateTab]?.levelName}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
