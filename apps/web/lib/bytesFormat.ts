export function formatBytes(bytes?: number | null) {
    if (!bytes) return "—"

    const units = ["B", "KB", "MB", "GB", "TB"]

    let value = bytes
    let unit = 0

    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024
        unit++
    }

    return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`
}