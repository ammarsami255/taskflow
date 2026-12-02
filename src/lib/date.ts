const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDaysISO(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function diffDays(fromISO: string, toISO: string): number {
  const from = parseISODate(fromISO)
  const to = parseISODate(toISO)
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((utcTo - utcFrom) / 86_400_000)
}

export function isoDaysAgo(days: number): string {
  return addDaysISO(todayISO(), -days)
}

export function formatShortDate(iso: string): string {
  const date = parseISODate(iso)
  return `${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}`
}

export function formatDateWithYear(iso: string): string {
  const date = parseISODate(iso)
  return `${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}, ${date.getFullYear()}`
}

export function formatWeekdayDate(iso: string): string {
  const date = parseISODate(iso)
  return `${DAY_NAMES[date.getDay()].slice(0, 3)}, ${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}`
}

export function formatMonthYear(year: number, month: number): string {
  return `${MONTH_NAMES[month]} ${year}`
}

export function monthName(month: number): string {
  return MONTH_NAMES[month]
}

export function weekdayShort(date: Date): string {
  return DAY_NAMES[date.getDay()].slice(0, 3)
}

export function isToday(iso: string): boolean {
  return iso === todayISO()
}

export function startOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = copy.getDay()
  const offset = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + offset)
  return copy
}

export interface CalendarDay {
  date: Date
  iso: string
  inMonth: boolean
  isToday: boolean
  isWeekend: boolean
}

export function getMonthMatrix(year: number, month: number): CalendarDay[] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const totalCells = Math.max(35, Math.ceil((offset + daysInMonth) / 7) * 7)
  const days: CalendarDay[] = []
  for (let i = 0; i < totalCells; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const iso = toISODate(date)
    days.push({
      date,
      iso,
      inMonth: date.getMonth() === month,
      isToday: iso === todayISO(),
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    })
  }
  return days
}

export function getWeekDays(referenceISO: string): string[] {
  const start = startOfWeek(parseISODate(referenceISO))
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    return toISODate(date)
  })
}

export function lastNDays(count: number): string[] {
  const days: string[] = []
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(isoDaysAgo(i))
  }
  return days
}

export type DueTone = 'overdue' | 'today' | 'tomorrow' | 'soon' | 'normal' | 'none'

export function dueLabel(iso: string | null): { label: string; tone: DueTone } {
  if (!iso) return { label: 'No due date', tone: 'none' }
  const delta = diffDays(todayISO(), iso)
  if (delta < 0) {
    return { label: delta === -1 ? 'Yesterday' : `${Math.abs(delta)}d overdue`, tone: 'overdue' }
  }
  if (delta === 0) return { label: 'Today', tone: 'today' }
  if (delta === 1) return { label: 'Tomorrow', tone: 'tomorrow' }
  if (delta <= 7) return { label: `In ${delta} days`, tone: 'soon' }
  return { label: formatShortDate(iso), tone: 'normal' }
}

export function relativeTime(timestamp: string): string {
  const then = new Date(timestamp).getTime()
  const now = Date.now()
  const seconds = Math.max(0, Math.floor((now - then) / 1000))
  if (seconds < 45) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  const date = new Date(then)
  return `${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}`
}

export function greeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function longToday(): string {
  const now = new Date()
  return `${DAY_NAMES[now.getDay()]}, ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}`
}

export function monthLabelShort(month: number): string {
  return MONTH_NAMES[month].slice(0, 3)
}

export function formatDurationDays(days: number): string {
  if (days === 0) return 'Due today'
  if (days < 0) return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} overdue`
  return `${days} ${days === 1 ? 'day' : 'days'} left`
}
