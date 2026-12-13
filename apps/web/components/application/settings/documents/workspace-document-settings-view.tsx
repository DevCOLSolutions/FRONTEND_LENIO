"use client"

import React, { useState } from "react"
import { useWorkspaceDocumentSettingsStore } from "@/store/workspace-document-settings-store"
import {
    Hash,
    Layers,
    Tag,
    QrCode,
    Sparkles,
    CheckCircle2,
    ShieldCheck,
    RotateCcw,
    FileText,
    ArrowRight,
    ExternalLink,
    Lock,
    Eye,
} from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Badge } from "@workspace/ui/components/badge"
import { sileo } from "sileo"

type SubTab = "numeracion" | "versionado" | "identificacion" | "qr"

export default function WorkspaceDocumentSettingsView() {
    const [activeSubTab, setActiveSubTab] = useState<SubTab>("numeracion")
    const {
        settings,
        updateNumbering,
        updateVersioning,
        updateIdentity,
        updateQr,
        resetToDefaults,
        generateSampleCode,
    } = useWorkspaceDocumentSettingsStore()

    const { numeracion, versionado, identificacion, qr } = settings

    const handleSaveNotification = () => {
        sileo.success({
            title: "Configuración guardada",
            description: "Las reglas documentales del workspace se han actualizado correctamente.",
        })
    }

    const currentYear = new Date().getFullYear()

    return (
        <div className="flex flex-col gap-6 max-w-4xl pb-12">
            {/* Header de la sección */}
            <div className="flex flex-col gap-1 pb-4 border-b border-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <FileText className="size-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-foreground">Gestión y Reglas Documentales</h2>
                            <p className="text-xs text-muted-foreground">
                                Define la numeración oficial, ciclo de versiones, metadatos y trazabilidad QR para todos los documentos del colegio.
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            resetToDefaults()
                            sileo.info({
                                title: "Valores restablecidos",
                                description: "Se han restaurado los valores predeterminados institucionales.",
                            })
                        }}
                        className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                    >
                        <RotateCcw className="size-3.5" />
                        Restablecer
                    </Button>
                </div>

                {/* Sub-pestañas */}
                <div className="flex items-center gap-1 p-1 mt-4 bg-muted/50 border border-border/80 rounded-lg w-fit">
                    <button
                        type="button"
                        onClick={() => setActiveSubTab("numeracion")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                            activeSubTab === "numeracion"
                                ? "bg-background text-foreground shadow-xs font-semibold"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <Hash className="size-3.5" />
                        Numeración documental
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab("versionado")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                            activeSubTab === "versionado"
                                ? "bg-background text-foreground shadow-xs font-semibold"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <Layers className="size-3.5" />
                        Versionado
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab("identificacion")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                            activeSubTab === "identificacion"
                                ? "bg-background text-foreground shadow-xs font-semibold"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <Tag className="size-3.5" />
                        Identificación
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveSubTab("qr")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                            activeSubTab === "qr"
                                ? "bg-background text-foreground shadow-xs font-semibold"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <QrCode className="size-3.5" />
                        QR y Trazabilidad
                    </button>
                </div>
            </div>

            {/* Sub-sección 1: Numeración Documental */}
            {activeSubTab === "numeracion" && (
                <div className="flex flex-col gap-6">
                    {/* Live Preview Card */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-primary/20 bg-primary/5">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <Sparkles className="size-4 text-primary" />
                                <span className="text-xs font-semibold text-foreground">Código de numeración proyectado</span>
                                <Badge variant="outline" className="text-[10px] bg-background text-primary border-primary/30">
                                    En vivo
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Así se generarán los códigos automáticos en los documentos según las reglas activas.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="px-4 py-2 rounded-lg bg-background border border-primary/30 shadow-xs font-mono font-bold text-lg text-foreground tracking-wider">
                                {generateSampleCode()}
                            </div>
                        </div>
                    </div>

                    {/* Reglas de Numeración */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Prefijo por defecto */}
                        <div className="flex flex-col gap-1.5 p-4 rounded-lg border bg-card">
                            <Label className="text-xs font-medium">Prefijo predeterminado</Label>
                            <Input
                                value={numeracion.prefijoDefecto}
                                onChange={(e) => updateNumbering({ prefijoDefecto: e.target.value.toUpperCase() })}
                                placeholder="Ej: ACT, FOR, CIR"
                                className="font-mono uppercase"
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Sigla que identifica el tipo de formato cuando no tenga una regla específica.
                            </p>
                        </div>

                        {/* Separador */}
                        <div className="flex flex-col gap-1.5 p-4 rounded-lg border bg-card">
                            <Label className="text-xs font-medium">Separador entre partes</Label>
                            <Select
                                value={numeracion.separador}
                                onValueChange={(val) => updateNumbering({ separador: val })}
                            >
                                <SelectTrigger className="font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="-">Guion ( - ) [Ej: ACT-2026-001]</SelectItem>
                                    <SelectItem value="/">Barra ( / ) [Ej: ACT/2026/001]</SelectItem>
                                    <SelectItem value=".">Punto ( . ) [Ej: ACT.2026.001]</SelectItem>
                                    <SelectItem value="_">Guion bajo ( _ ) [Ej: ACT_2026_001]</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[11px] text-muted-foreground">
                                Carácter usado para unir prefijos, año y consecutivo.
                            </p>
                        </div>

                        {/* Año */}
                        <div className="flex flex-col gap-2 p-4 rounded-lg border bg-card">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-medium">Incluir año en el código</Label>
                                <Switch
                                    checked={numeracion.incluirAnio}
                                    onCheckedChange={(checked) => updateNumbering({ incluirAnio: checked })}
                                />
                            </div>
                            {numeracion.incluirAnio && (
                                <div className="flex items-center gap-2 pt-2">
                                    <span className="text-xs text-muted-foreground">Formato:</span>
                                    <Select
                                        value={numeracion.formatoAnio}
                                        onValueChange={(val) => updateNumbering({ formatoAnio: val as "YYYY" | "YY" })}
                                    >
                                        <SelectTrigger className="font-mono w-28">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="YYYY">{currentYear} (4 dígitos)</SelectItem>
                                            <SelectItem value="YY">{String(currentYear).slice(-2)} (2 dígitos)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <p className="text-[11px] text-muted-foreground">
                                Agrega automáticamente el año de expedición al código.
                            </p>
                        </div>

                        {/* Dígitos de consecutivo */}
                        <div className="flex flex-col gap-1.5 p-4 rounded-lg border bg-card">
                            <Label className="text-xs font-medium">Dígitos del número consecutivo</Label>
                            <Select
                                value={String(numeracion.digitosConsecutivo)}
                                onValueChange={(val) => updateNumbering({ digitosConsecutivo: parseInt(val) })}
                            >
                                <SelectTrigger className="font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">1 dígito (1, 2, 3...)</SelectItem>
                                    <SelectItem value="2">2 dígitos (01, 02, 03...)</SelectItem>
                                    <SelectItem value="3">3 dígitos (001, 002, 003...)</SelectItem>
                                    <SelectItem value="4">4 dígitos (0001, 0002, 0003...)</SelectItem>
                                    <SelectItem value="5">5 dígitos (00001, 00002, 00003...)</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[11px] text-muted-foreground">
                                Relleno con ceros a la izquierda para el número correlativo.
                            </p>
                        </div>
                    </div>

                    {/* Alcance y Reinicio */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-2 p-4 rounded-lg border bg-card">
                            <Label className="text-xs font-semibold text-foreground">Alcance de la numeración</Label>
                            <Select
                                value={numeracion.alcance}
                                onValueChange={(val) => updateNumbering({ alcance: val as any })}
                            >
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="por_tipo">Por tipo de documento (Circulares, Actas, etc. tienen contadores separados)</SelectItem>
                                    <SelectItem value="por_formato">Por formato individual (Cada plantilla lleva su propio consecutivo)</SelectItem>
                                    <SelectItem value="global">Global (Un único contador correlativo para todo el colegio)</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                Define si los consecutivos son independientes por categoría o si comparten un único correlativo central.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 p-4 rounded-lg border bg-card">
                            <Label className="text-xs font-semibold text-foreground">Reinicio del consecutivo</Label>
                            <Select
                                value={numeracion.reinicio}
                                onValueChange={(val) => updateNumbering({ reinicio: val as any })}
                            >
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="anual">Anual (Se reinicia a 1 cada 1 de enero)</SelectItem>
                                    <SelectItem value="periodo_academico">Por periodo académico (Reinicio con el nuevo año escolar)</SelectItem>
                                    <SelectItem value="nunca">Nunca (Correlativo perpetuo ascendente)</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                Regla que determina cuándo el contador regresa al valor inicial.
                            </p>
                        </div>
                    </div>

                    {/* Prefijos específicos por categoría */}
                    <div className="flex flex-col gap-3 p-4 rounded-lg border bg-card">
                        <Label className="text-xs font-semibold text-foreground">Prefijos por tipo de documento</Label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div>
                                <span className="text-[11px] text-muted-foreground block mb-1">Institucional / Actas</span>
                                <Input
                                    value={numeracion.prefijosPorTipo.institutional ?? "ACT"}
                                    onChange={(e) =>
                                        updateNumbering({
                                            prefijosPorTipo: {
                                                ...numeracion.prefijosPorTipo,
                                                institutional: e.target.value.toUpperCase(),
                                            },
                                        })
                                    }
                                    className="font-mono uppercase"
                                />
                            </div>
                            <div>
                                <span className="text-[11px] text-muted-foreground block mb-1">Académico / Planes</span>
                                <Input
                                    value={numeracion.prefijosPorTipo.academic ?? "PLA"}
                                    onChange={(e) =>
                                        updateNumbering({
                                            prefijosPorTipo: {
                                                ...numeracion.prefijosPorTipo,
                                                academic: e.target.value.toUpperCase(),
                                            },
                                        })
                                    }
                                    className="font-mono uppercase"
                                />
                            </div>
                            <div>
                                <span className="text-[11px] text-muted-foreground block mb-1">Evaluación / Rúbricas</span>
                                <Input
                                    value={numeracion.prefijosPorTipo.evaluation ?? "EVAL"}
                                    onChange={(e) =>
                                        updateNumbering({
                                            prefijosPorTipo: {
                                                ...numeracion.prefijosPorTipo,
                                                evaluation: e.target.value.toUpperCase(),
                                            },
                                        })
                                    }
                                    className="font-mono uppercase"
                                />
                            </div>
                            <div>
                                <span className="text-[11px] text-muted-foreground block mb-1">Circulares Oficiales</span>
                                <Input
                                    value={numeracion.prefijosPorTipo.circular ?? "CIR"}
                                    onChange={(e) =>
                                        updateNumbering({
                                            prefijosPorTipo: {
                                                ...numeracion.prefijosPorTipo,
                                                circular: e.target.value.toUpperCase(),
                                            },
                                        })
                                    }
                                    className="font-mono uppercase"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Sub-sección 2: Versionado */}
            {activeSubTab === "versionado" && (
                <div className="flex flex-col gap-6">
                    {/* Explicación de ciclo de vida */}
                    <div className="p-4 rounded-xl border border-border bg-card flex flex-col gap-3">
                        <Label className="text-xs font-semibold text-foreground">Ciclo de vida oficial de formatos y documentos</Label>
                        <p className="text-xs text-muted-foreground">
                            Lenio gestiona el ciclo documental para garantizar trazabilidad y validez institucional.
                        </p>

                        <div className="flex items-center gap-1.5 flex-wrap py-2">
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground border">
                                1. Borrador
                            </span>
                            <ArrowRight className="size-3 text-muted-foreground/60" />
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                                2. En revisión
                            </span>
                            <ArrowRight className="size-3 text-muted-foreground/60" />
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                                3. Aprobado
                            </span>
                            <ArrowRight className="size-3 text-muted-foreground/60" />
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                                4. Publicado (Vigente)
                            </span>
                            <ArrowRight className="size-3 text-muted-foreground/60" />
                            <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-500/10 text-slate-600 dark:text-slate-400 border">
                                5. Archivado
                            </span>
                        </div>
                    </div>

                    {/* Controles de versión */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                            <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                    <Lock className="size-4 text-primary" />
                                    <Label className="text-xs font-semibold text-foreground">
                                        Inmutabilidad de versiones publicadas
                                    </Label>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    Una vez publicado un documento o plantilla, no se puede alterar su contenido original. Cualquier cambio genera una nueva versión (ej: v1.1).
                                </span>
                            </div>
                            <Switch
                                checked={versionado.publicadasInmutables}
                                onCheckedChange={(checked) => updateVersioning({ publicadasInmutables: checked })}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                            <div className="flex flex-col gap-0.5">
                                <Label className="text-xs font-semibold text-foreground">
                                    Notas de modificación obligatorias
                                </Label>
                                <span className="text-xs text-muted-foreground">
                                    Exige que el docente o administrador detalle los cambios realizados al expedir una nueva versión.
                                </span>
                            </div>
                            <Switch
                                checked={versionado.requerirNotasCambio}
                                onCheckedChange={(checked) => updateVersioning({ requerirNotasCambio: checked })}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                            <div className="flex flex-col gap-0.5">
                                <Label className="text-xs font-semibold text-foreground">
                                    Aprobación formal requerida
                                </Label>
                                <span className="text-xs text-muted-foreground">
                                    Requiere el visto bueno de Coordinación o Rectoría antes de que una plantilla pase al estado "Publicado".
                                </span>
                            </div>
                            <Switch
                                checked={versionado.requerirAprobacion}
                                onCheckedChange={(checked) => updateVersioning({ requerirAprobacion: checked })}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                            <div className="flex flex-col gap-0.5">
                                <Label className="text-xs font-semibold text-foreground">
                                    Esquema de numeración de versiones
                                </Label>
                                <span className="text-xs text-muted-foreground">
                                    Formato de incremento de versión al guardar revisiones.
                                </span>
                            </div>
                            <Select
                                value={versionado.esquemaVersion}
                                onValueChange={(val) => updateVersioning({ esquemaVersion: val as "decimal" | "semver" })}
                            >
                                <SelectTrigger className="font-mono w-44">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="decimal">Decimal (v1.0, v1.1, v2.0)</SelectItem>
                                    <SelectItem value="semver">SemVer (v1.0.0, v1.1.0)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            )}

            {/* Sub-sección 3: Identificación Documental */}
            {activeSubTab === "identificacion" && (
                <div className="flex flex-col gap-6">
                    <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
                        <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                            <Tag className="size-4 text-primary" />
                            Regla de consumo arquitectónico
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            Aquí defines qué información institucional obligatoria debe asociarse a los documentos. El <strong>Constructor de Formatos</strong> simplemente consume estas reglas y permite al diseñador decidir dónde ubicarlas en la hoja, sin tener que reinventar o quemar datos manualmente.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        <Label className="text-xs font-semibold text-foreground">Metadatos automáticos en cabeceras y pies</Label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Código oficial</span>
                                    <span className="text-[11px] text-muted-foreground">Ej: ACT-2026-001</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarCodigo}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarCodigo: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Versión vigente</span>
                                    <span className="text-[11px] text-muted-foreground">Ej: v1.0</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarVersion}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarVersion: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Fecha de expedición / vigencia</span>
                                    <span className="text-[11px] text-muted-foreground">Fecha oficial de aprobación</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarFechaVigencia}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarFechaVigencia: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Estado documental</span>
                                    <span className="text-[11px] text-muted-foreground">Ej: Publicado / Vigente</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarEstado}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarEstado: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Autor / Propietario</span>
                                    <span className="text-[11px] text-muted-foreground">Docente o dependencia responsable</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarAutorPropietario}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarAutorPropietario: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card">
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-foreground">Nombre de la Institución</span>
                                    <span className="text-[11px] text-muted-foreground">Colegio o centro educativo</span>
                                </div>
                                <Switch
                                    checked={identificacion.mostrarInstitucion}
                                    onCheckedChange={(checked) => updateIdentity({ mostrarInstitucion: checked })}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Sub-sección 4: QR y Trazabilidad */}
            {activeSubTab === "qr" && (
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-primary/5">
                        <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                                <QrCode className="size-5 text-primary" />
                                <Label className="text-xs font-semibold text-foreground">
                                    Generación de QR de autenticidad institucional
                                </Label>
                            </div>
                            <span className="text-xs text-muted-foreground">
                                Permite verificar con el celular la autenticidad del documento físico y comprobar que corresponde a la versión vigente en Lenio.
                            </span>
                        </div>
                        <Switch
                            checked={qr.habilitarQr}
                            onCheckedChange={(checked) => updateQr({ habilitarQr: checked })}
                        />
                    </div>

                    {qr.habilitarQr && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="flex flex-col gap-4 p-4 rounded-lg border bg-card">
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-xs font-semibold text-foreground">Nivel de acceso al escanear</Label>
                                    <Select
                                        value={qr.nivelAcceso}
                                        onValueChange={(val) => updateQr({ nivelAcceso: val as "publico" | "workspace" })}
                                    >
                                        <SelectTrigger className="">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="publico">Público (Cualquiera valida autenticidad y vigencia)</SelectItem>
                                            <SelectItem value="workspace">Solo Workspace (Requiere login en el colegio)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-[11px] text-muted-foreground">
                                        Determina si personas externas (padres de familia, entidades) pueden verificar la validez del documento.
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-medium text-foreground">Leyenda institucional al pie</span>
                                        <span className="text-[11px] text-muted-foreground">
                                            "Escanea para verificar autenticidad"
                                        </span>
                                    </div>
                                    <Switch
                                        checked={qr.mostrarLeyendaVerificacion}
                                        onCheckedChange={(checked) => updateQr({ mostrarLeyendaVerificacion: checked })}
                                    />
                                </div>
                            </div>

                            {/* Tarjeta simulación QR */}
                            <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-dashed bg-muted/20 text-center">
                                <div className="p-3 bg-background border rounded-lg shadow-2xs">
                                    <QrCode className="size-20 text-foreground" />
                                </div>
                                <span className="text-xs font-semibold text-foreground mt-2">
                                    {qr.mostrarLeyendaVerificacion ? "Escanea para verificar autenticidad" : "Verificación Lenio"}
                                </span>
                                <span className="text-[10px] font-mono text-muted-foreground mt-0.5">
                                    {qr.baseUrlVerificacion}/doc/{generateSampleCode()}
                                </span>
                                <Badge variant="secondary" className="text-[10px] mt-2 gap-1">
                                    <ShieldCheck className="size-3 text-emerald-600" />
                                    {qr.nivelAcceso === "publico" ? "Verificación pública" : "Acceso restringido"}
                                </Badge>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
