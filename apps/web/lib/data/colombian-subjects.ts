/**
 * Catálogo canónico de asignaturas del sistema educativo colombiano
 * Basado en los lineamientos curriculares y estándares básicos de competencias
 * del Ministerio de Educación Nacional de Colombia (MEN - Ley 115 de 1994 y Decreto 1860).
 */

export interface ColombianSubjectPreset {
    name: string
    code: string
    defaultWeeklyHours: number
    areaCategory: string
    areaKeywords: string[]
    description: string
    type: "Obligatoria" | "Optativa"
    aliases?: string[]
}

export const COLOMBIAN_SUBJECTS_CATALOG: ColombianSubjectPreset[] = [
    // ----------------------------------------------------
    // CIENCIAS NATURALES Y EDUCACIÓN AMBIENTAL
    // ----------------------------------------------------
    {
        name: "Biología",
        code: "BIO",
        defaultWeeklyHours: 4,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "biologia", "ambiental", "ciencias"],
        description: "Estudio de los seres vivos, ecosistemas, genética y evolución.",
        type: "Obligatoria",
        aliases: ["bio", "biologia", "seres vivos", "ecosistemas"],
    },
    {
        name: "Ciencias Naturales",
        code: "CNAT",
        defaultWeeklyHours: 4,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "biologia", "ambiental", "ciencias"],
        description: "Fundamentos del entorno vivo, entorno físico y ciencia, tecnología y sociedad.",
        type: "Obligatoria",
        aliases: ["naturales", "cnat", "ciencias naturales", "entorno vivo"],
    },
    {
        name: "Química",
        code: "QUI",
        defaultWeeklyHours: 4,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "quimica", "ciencias"],
        description: "Estructura de la materia, transformaciones químicas, estequiometría y laboratorio.",
        type: "Obligatoria",
        aliases: ["qui", "quimica", "laboratorio de quimica"],
    },
    {
        name: "Física",
        code: "FIS",
        defaultWeeklyHours: 4,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "fisica", "ciencias"],
        description: "Mecánica clásica, ondas, termodinámica, electromagnetismo y óptica.",
        type: "Obligatoria",
        aliases: ["fis", "fisica", "laboratorio de fisica"],
    },
    {
        name: "Educación Ambiental y Ecología",
        code: "EAMB",
        defaultWeeklyHours: 2,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "ambiental", "ecologia", "ciencias"],
        description: "Conciencia ecológica, desarrollo sostenible, PRAE y cuidado de la biodiversidad.",
        type: "Obligatoria",
        aliases: ["ambiental", "ecologia", "prae", "medio ambiente"],
    },
    {
        name: "Bioquímica",
        code: "BQ",
        defaultWeeklyHours: 3,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "quimica", "biologia"],
        description: "Procesos moleculares y metabólicos en organismos vivos.",
        type: "Optativa",
        aliases: ["bioquimica", "bq"],
    },
    {
        name: "Microbiología",
        code: "MICR",
        defaultWeeklyHours: 2,
        areaCategory: "Ciencias Naturales y Educación Ambiental",
        areaKeywords: ["naturales", "biologia"],
        description: "Estudio de microorganismos y su impacto en la salud y el ambiente.",
        type: "Optativa",
        aliases: ["microbiologia"],
    },

    // ----------------------------------------------------
    // MATEMÁTICAS
    // ----------------------------------------------------
    {
        name: "Matemáticas",
        code: "MAT",
        defaultWeeklyHours: 5,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "calculo", "aritmetica", "algebra"],
        description: "Pensamiento numérico, espacial, métrico, aleatorio y variacional.",
        type: "Obligatoria",
        aliases: ["mat", "matematicas", "mates", "matematica"],
    },
    {
        name: "Geometría",
        code: "GEOM",
        defaultWeeklyHours: 2,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "geometria"],
        description: "Pensamiento espacial y sistemas geométricos, áreas, volúmenes y transformaciones.",
        type: "Obligatoria",
        aliases: ["geom", "geometria"],
    },
    {
        name: "Álgebra",
        code: "ALG",
        defaultWeeklyHours: 4,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "algebra"],
        description: "Expresiones algebraicas, ecuaciones, polinomios y funciones.",
        type: "Obligatoria",
        aliases: ["alg", "algebra"],
    },
    {
        name: "Trigonometría",
        code: "TRIG",
        defaultWeeklyHours: 3,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "trigonometria"],
        description: "Razones trigonométricas, identidades, funciones circulares y aplicaciones.",
        type: "Obligatoria",
        aliases: ["trig", "trigonometria"],
    },
    {
        name: "Cálculo",
        code: "CALC",
        defaultWeeklyHours: 4,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "calculo"],
        description: "Límites, continuidad, derivadas, integrales y análisis funcional.",
        type: "Obligatoria",
        aliases: ["calc", "calculo", "calculo diferencial", "calculo integral"],
    },
    {
        name: "Estadística y Probabilidad",
        code: "EST",
        defaultWeeklyHours: 2,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "estadistica"],
        description: "Pensamiento aleatorio, análisis de datos, distribuciones y probabilidad.",
        type: "Obligatoria",
        aliases: ["est", "estadistica", "probabilidad"],
    },
    {
        name: "Razonamiento Lógico",
        code: "RLOG",
        defaultWeeklyHours: 2,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "logica"],
        description: "Resolución de problemas, lógica proposicional y pensamiento abstracto.",
        type: "Optativa",
        aliases: ["logica", "razonamiento"],
    },
    {
        name: "Matemáticas Financieras",
        code: "MFIN",
        defaultWeeklyHours: 2,
        areaCategory: "Matemáticas",
        areaKeywords: ["matematicas", "finanzas", "economia"],
        description: "Interés simple, interés compuesto, valor del dinero en el tiempo y presupuesto.",
        type: "Optativa",
        aliases: ["finanzas", "matematica financiera"],
    },

    // ----------------------------------------------------
    // HUMANIDADES, LENGUA CASTELLANA E IDIOMAS
    // ----------------------------------------------------
    {
        name: "Lengua Castellana",
        code: "LCAS",
        defaultWeeklyHours: 5,
        areaCategory: "Humanidades y Lengua Castellana",
        areaKeywords: ["humanidades", "lengua", "castellana", "espanol", "literatura"],
        description: "Comprensión lectora, producción escrita, semántica, sintaxis y literatura.",
        type: "Obligatoria",
        aliases: ["lengua", "castellana", "espanol", "lenguaje", "lcas"],
    },
    {
        name: "Español y Literatura",
        code: "ESP",
        defaultWeeklyHours: 4,
        areaCategory: "Humanidades y Lengua Castellana",
        areaKeywords: ["humanidades", "espanol", "literatura", "lengua"],
        description: "Habilidades comunicativas, análisis de textos y corrientes literarias.",
        type: "Obligatoria",
        aliases: ["esp", "espanol", "literatura"],
    },
    {
        name: "Comprensión Lectora y Redacción",
        code: "CLEC",
        defaultWeeklyHours: 2,
        areaCategory: "Humanidades y Lengua Castellana",
        areaKeywords: ["humanidades", "lengua", "lectura"],
        description: "Técnicas de lectura crítica, análisis argumentativo y redacción de ensayos.",
        type: "Optativa",
        aliases: ["lectura", "comprension lectora", "redaccion"],
    },
    {
        name: "Idioma Extranjero - Inglés",
        code: "ING",
        defaultWeeklyHours: 4,
        areaCategory: "Idiomas Extranjeros",
        areaKeywords: ["ingles", "idiomas", "extranjero", "humanidades"],
        description: "Competencias comunicativas en lengua inglesa bajo marco MCER (A1-B2).",
        type: "Obligatoria",
        aliases: ["ing", "ingles", "english", "idioma extranjero"],
    },
    {
        name: "Inglés Técnico",
        code: "INGT",
        defaultWeeklyHours: 3,
        areaCategory: "Idiomas Extranjeros",
        areaKeywords: ["ingles", "idiomas"],
        description: "Terminología técnica, lectura científica y comunicación profesional en inglés.",
        type: "Optativa",
        aliases: ["ingles tecnico", "technical english"],
    },
    {
        name: "Francés",
        code: "FRAN",
        defaultWeeklyHours: 3,
        areaCategory: "Idiomas Extranjeros",
        areaKeywords: ["frances", "idiomas", "extranjero"],
        description: "Desarrollo de competencias básicas e intermedias en idioma francés.",
        type: "Optativa",
        aliases: ["fran", "frances", "francais"],
    },
    {
        name: "Portugués",
        code: "PORT",
        defaultWeeklyHours: 2,
        areaCategory: "Idiomas Extranjeros",
        areaKeywords: ["portugues", "idiomas"],
        description: "Introducción a la lengua portuguesa y cultura luso-brasileña.",
        type: "Optativa",
        aliases: ["port", "portugues"],
    },

    // ----------------------------------------------------
    // CIENCIAS SOCIALES, HISTORIA, GEOGRAFÍA Y FILOSOFÍA
    // ----------------------------------------------------
    {
        name: "Ciencias Sociales",
        code: "CSOC",
        defaultWeeklyHours: 4,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "historia", "geografia", "democracia"],
        description: "Relaciones con la historia y las culturas, relaciones espaciales y ambientales.",
        type: "Obligatoria",
        aliases: ["sociales", "csoc", "ciencias sociales"],
    },
    {
        name: "Historia de Colombia y Universal",
        code: "HIST",
        defaultWeeklyHours: 3,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "historia"],
        description: "Procesos históricos colombianos, latinoamericanos y globales con enfoque crítico.",
        type: "Obligatoria",
        aliases: ["hist", "historia", "historia de colombia"],
    },
    {
        name: "Geografía",
        code: "GEOG",
        defaultWeeklyHours: 2,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "geografia"],
        description: "Geografía física, humana, económica y geopolítica regional y mundial.",
        type: "Obligatoria",
        aliases: ["geog", "geografia"],
    },
    {
        name: "Constitución Política y Democracia",
        code: "CPOL",
        defaultWeeklyHours: 2,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "constitucion", "democracia", "ciudadania"],
        description: "Derechos fundamentales, estructura del Estado colombiano y participación ciudadana.",
        type: "Obligatoria",
        aliases: ["constitucion", "democracia", "cpol", "civica"],
    },
    {
        name: "Filosofía",
        code: "FILO",
        defaultWeeklyHours: 3,
        areaCategory: "Ciencias Sociales / Filosofía",
        areaKeywords: ["filosofia", "sociales", "humanidades"],
        description: "Epistemología, ontología, ética filosófica, lógica y pensamiento crítico.",
        type: "Obligatoria",
        aliases: ["filo", "filosofia"],
    },
    {
        name: "Ciencias Económicas y Políticas",
        code: "CECP",
        defaultWeeklyHours: 3,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "economia", "politica"],
        description: "Sistemas económicos, macroeconomía, microeconomía y teoría política.",
        type: "Obligatoria",
        aliases: ["economia", "politica", "cecp", "ciencias politicas"],
    },
    {
        name: "Cátedra de la Paz",
        code: "CPAZ",
        defaultWeeklyHours: 1,
        areaCategory: "Ciencias Sociales / Convivencia",
        areaKeywords: ["paz", "sociales", "convivencia", "ciudadania"],
        description: "Cultura de paz, resolución pacífica de conflictos y memoria histórica (Ley 1732).",
        type: "Obligatoria",
        aliases: ["paz", "catedra de la paz", "cpaz"],
    },
    {
        name: "Sociología",
        code: "SOCI",
        defaultWeeklyHours: 2,
        areaCategory: "Ciencias Sociales",
        areaKeywords: ["sociales", "sociologia"],
        description: "Estructuras sociales, dinámicas comunitarias y transformaciones culturales.",
        type: "Optativa",
        aliases: ["sociologia", "soci"],
    },

    // ----------------------------------------------------
    // EDUCACIÓN ARTÍSTICA Y CULTURAL
    // ----------------------------------------------------
    {
        name: "Educación Artística",
        code: "EART",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Artística",
        areaKeywords: ["artistica", "arte", "musica", "cultura"],
        description: "Sensibilidad estética, apreciación artística y expresión creativa.",
        type: "Obligatoria",
        aliases: ["arte", "artistica", "artes", "eart"],
    },
    {
        name: "Música",
        code: "MUS",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Artística",
        areaKeywords: ["musica", "artistica", "arte"],
        description: "Iniciación instrumental, solfeo, coro, ritmo y apreciación musical.",
        type: "Obligatoria",
        aliases: ["mus", "musica", "instrumentos", "coro"],
    },
    {
        name: "Artes Plásticas y Visuales",
        code: "APLAS",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Artística",
        areaKeywords: ["artistica", "plastica", "dibujo", "pintura"],
        description: "Dibujo, pintura, escultura, grabado y teoría del color.",
        type: "Obligatoria",
        aliases: ["artes plasticas", "pintura", "dibujo", "aplas"],
    },
    {
        name: "Danza y Folclor",
        code: "DANZ",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Artística",
        areaKeywords: ["danza", "folclor", "artistica", "baile"],
        description: "Ritmos tradicionales colombianos, expresión corporal y danza contemporánea.",
        type: "Optativa",
        aliases: ["danza", "baile", "folclor"],
    },
    {
        name: "Teatro y Artes Escénicas",
        code: "TEAT",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Artística",
        areaKeywords: ["teatro", "escenicas", "artistica"],
        description: "Dramaturgia, expresión vocal, improvisación y montaje escénico.",
        type: "Optativa",
        aliases: ["teatro", "artes escenicas"],
    },

    // ----------------------------------------------------
    // EDUCACIÓN FÍSICA, RECREACIÓN Y DEPORTES
    // ----------------------------------------------------
    {
        name: "Educación Física, Recreación y Deportes",
        code: "EDF",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Física",
        areaKeywords: ["fisica", "deportes", "recreacion"],
        description: "Patrones de movimiento, capacidades físicas, hábitos saludables y deporte escolar.",
        type: "Obligatoria",
        aliases: ["educacion fisica", "ed fisica", "edf", "deportes", "gimnasia"],
    },
    {
        name: "Entrenamiento Deportivo",
        code: "EDEP",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Física",
        areaKeywords: ["deportes", "entrenamiento", "fisica"],
        description: "Tácticas, reglamento y fundamentación en disciplinas deportivas escolares.",
        type: "Optativa",
        aliases: ["deportes", "entrenamiento"],
    },
    {
        name: "Natación",
        code: "NAT",
        defaultWeeklyHours: 2,
        areaCategory: "Educación Física",
        areaKeywords: ["natacion", "deportes", "acuatico"],
        description: "Técnicas de nado, flotabilidad y salvamento acuático escolar.",
        type: "Optativa",
        aliases: ["natacion"],
    },

    // ----------------------------------------------------
    // TECNOLOGÍA E INFORMÁTICA
    // ----------------------------------------------------
    {
        name: "Tecnología e Informática",
        code: "INFO",
        defaultWeeklyHours: 2,
        areaCategory: "Tecnología e Informática",
        areaKeywords: ["tecnologia", "informatica", "sistemas", "computacion"],
        description: "Naturaleza de la tecnología, apropiación y uso de TIC y solución de problemas técnicos.",
        type: "Obligatoria",
        aliases: ["informatica", "sistemas", "tecnologia", "computacion", "info", "tic"],
    },
    {
        name: "Programación y Pensamiento Computacional",
        code: "PROG",
        defaultWeeklyHours: 2,
        areaCategory: "Tecnología e Informática",
        areaKeywords: ["tecnologia", "programacion", "computacion", "software"],
        description: "Algoritmos, estructuras de datos, lógica de programación y desarrollo web/software.",
        type: "Optativa",
        aliases: ["programacion", "coding", "software", "algoritmos", "prog"],
    },
    {
        name: "Robótica y Automatización",
        code: "ROB",
        defaultWeeklyHours: 2,
        areaCategory: "Tecnología e Informática",
        areaKeywords: ["tecnologia", "robotica", "mecatronica"],
        description: "Electrónica básica, sensores, microcontroladores y prototipado robótico.",
        type: "Optativa",
        aliases: ["robotica", "mecatronica", "arduino"],
    },
    {
        name: "Diseño Digital y Multimedia",
        code: "DDIG",
        defaultWeeklyHours: 2,
        areaCategory: "Tecnología e Informática",
        areaKeywords: ["tecnologia", "diseno", "multimedia"],
        description: "Edición gráfica, audiovisual, animación y creación de contenidos digitales.",
        type: "Optativa",
        aliases: ["diseno digital", "multimedia"],
    },
    {
        name: "Dibujo Técnico",
        code: "DTEC",
        defaultWeeklyHours: 2,
        areaCategory: "Tecnología e Informática",
        areaKeywords: ["tecnologia", "dibujo", "tecnico", "geometria"],
        description: "Proyecciones ortogonales, acotado, escalas, vistas y diseño asistido por computador (CAD).",
        type: "Optativa",
        aliases: ["dibujo tecnico", "dtec", "cad"],
    },

    // ----------------------------------------------------
    // ÉTICA, VALORES Y RELIGIÓN
    // ----------------------------------------------------
    {
        name: "Educación Ética y en Valores Humanos",
        code: "ETICA",
        defaultWeeklyHours: 1,
        areaCategory: "Educación Ética",
        areaKeywords: ["etica", "valores", "moral", "convivencia"],
        description: "Desarrollo del juicio moral, dilemas éticos, autonomía y responsabilidad social.",
        type: "Obligatoria",
        aliases: ["etica", "valores", "etica y valores"],
    },
    {
        name: "Educación Religiosa Escolar (ERE)",
        code: "ERE",
        defaultWeeklyHours: 1,
        areaCategory: "Educación Religiosa",
        areaKeywords: ["religion", "religiosa", "ere", "espiritualidad"],
        description: "Hecho religioso, valores espirituales, historia y libertad de cultos.",
        type: "Obligatoria",
        aliases: ["ere", "religion", "educacion religiosa"],
    },
    {
        name: "Inteligencia Emocional y Habilidades para la Vida",
        code: "IEMO",
        defaultWeeklyHours: 1,
        areaCategory: "Educación Ética",
        areaKeywords: ["etica", "emocional", "habilidades"],
        description: "Autoconocimiento, autorregulación, empatía y resolución constructiva de conflictos.",
        type: "Optativa",
        aliases: ["emocional", "habilidades para la vida"],
    },

    // ----------------------------------------------------
    // EMPRENDIMIENTO Y FORMACIÓN TÉCNICA
    // ----------------------------------------------------
    {
        name: "Emprendimiento y Gestión Empresarial",
        code: "EMPR",
        defaultWeeklyHours: 2,
        areaCategory: "Emprendimiento / Técnica",
        areaKeywords: ["emprendimiento", "empresa", "comercio", "negocios"],
        description: "Mentalidad emprendedora, modelo de negocio, innovación y formulación de proyectos (Ley 1014).",
        type: "Obligatoria",
        aliases: ["emprendimiento", "gestion empresarial", "empr"],
    },
    {
        name: "Contabilidad y Finanzas",
        code: "CONT",
        defaultWeeklyHours: 2,
        areaCategory: "Emprendimiento / Técnica",
        areaKeywords: ["contabilidad", "finanzas", "comercio"],
        description: "Principios contables, partida doble, libros contables y nómina básica.",
        type: "Optativa",
        aliases: ["contabilidad", "finanzas", "cont"],
    },
    {
        name: "Metodología de la Investigación",
        code: "MINV",
        defaultWeeklyHours: 2,
        areaCategory: "Investigación / Técnica",
        areaKeywords: ["investigacion", "metodologia", "proyecto"],
        description: "Formulación de problemas de investigación, recolección de datos y normas APA.",
        type: "Optativa",
        aliases: ["investigacion", "metodologia"],
    },
    {
        name: "Proyecto de Grado",
        code: "PROY",
        defaultWeeklyHours: 3,
        areaCategory: "Investigación / Técnica",
        areaKeywords: ["proyecto", "grado", "tecnica"],
        description: "Desarrollo y sustentación del proyecto aplicado para bachillerato técnico/académico.",
        type: "Optativa",
        aliases: ["proyecto", "proyecto de grado"],
    },
]

/**
 * Normaliza un texto removiendo tildes y pasando a minúsculas
 */
export function normalizeCatalogText(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
}

/**
 * Busca coincidencias predictivas en el catálogo de asignaturas colombianas
 */
export function searchColombianSubjects(query: string, maxResults = 8): ColombianSubjectPreset[] {
    const q = normalizeCatalogText(query)
    if (!q) return COLOMBIAN_SUBJECTS_CATALOG.slice(0, maxResults)

    const scored = COLOMBIAN_SUBJECTS_CATALOG.map((subject) => {
        const nameNorm = normalizeCatalogText(subject.name)
        const codeNorm = normalizeCatalogText(subject.code)
        const catNorm = normalizeCatalogText(subject.areaCategory)

        let score = 0

        // Coincidencia exacta al inicio del nombre (ej: "bio" -> "Biología")
        if (nameNorm.startsWith(q)) {
            score += 100 - (nameNorm.length - q.length)
        }
        // Coincidencia exacta del código
        else if (codeNorm === q) {
            score += 90
        }
        // Código empieza con la query
        else if (codeNorm.startsWith(q)) {
            score += 80
        }
        // Palabra interna empieza con la query (ej: "castellana" en "Lengua Castellana")
        else {
            const words = nameNorm.split(/\s+/)
            const wordMatch = words.some((w) => w.startsWith(q))
            if (wordMatch) {
                score += 70
            } else if (nameNorm.includes(q)) {
                score += 50
            } else if (subject.aliases?.some((a) => normalizeCatalogText(a).includes(q))) {
                score += 40
            } else if (catNorm.includes(q)) {
                score += 20
            }
        }

        return { subject, score }
    })

    return scored
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, maxResults)
        .map((item) => item.subject)
}
