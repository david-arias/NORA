/** Tiempo transcurrido en palabras: «hace 5 minutos», «ayer». A partir de un mes, la fecha. */
export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000)
  const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
  if (minutes > -1) return 'ahora mismo'
  if (minutes > -60) return relative.format(minutes, 'minute')
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -60 * 24 * 30) return relative.format(Math.round(minutes / 60 / 24), 'day')
  return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'America/Bogota' }).format(Date.parse(iso))
}

export function fileSize(bytes: number): string {
  const mega = 1024 * 1024
  const [value, unit] = bytes < mega ? [bytes / 1024, 'KB'] : bytes < 1024 * mega ? [bytes / mega, 'MB'] : [bytes / 1024 / mega, 'GB']
  return `${new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(value)} ${unit}`
}

export const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`
