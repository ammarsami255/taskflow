import type { Priority, ProjectColor, TaskStatus } from '../types'

export const PROJECT_COLORS: { key: ProjectColor; label: string; hex: string }[] = [
  { key: 'indigo', label: 'Indigo', hex: '#6366f1' },
  { key: 'violet', label: 'Violet', hex: '#8b5cf6' },
  { key: 'blue', label: 'Blue', hex: '#3b82f6' },
  { key: 'teal', label: 'Teal', hex: '#14b8a6' },
  { key: 'emerald', label: 'Emerald', hex: '#10b981' },
  { key: 'amber', label: 'Amber', hex: '#f59e0b' },
  { key: 'orange', label: 'Orange', hex: '#f97316' },
  { key: 'rose', label: 'Rose', hex: '#f43f5e' },
]

export const PROJECT_COLOR_HEX: Record<ProjectColor, string> = Object.fromEntries(
  PROJECT_COLORS.map((color) => [color.key, color.hex]),
) as Record<ProjectColor, string>

export const PRIORITY_META: Record<
  Priority,
  { label: string; rank: number; dot: string; badge: string; text: string }
> = {
  urgent: {
    label: 'Urgent',
    rank: 4,
    dot: 'bg-red-500',
    badge:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25',
    text: 'text-red-600 dark:text-red-400',
  },
  high: {
    label: 'High',
    rank: 3,
    dot: 'bg-orange-500',
    badge:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/25',
    text: 'text-orange-600 dark:text-orange-400',
  },
  medium: {
    label: 'Medium',
    rank: 2,
    dot: 'bg-amber-500',
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25',
    text: 'text-amber-600 dark:text-amber-400',
  },
  low: {
    label: 'Low',
    rank: 1,
    dot: 'bg-slate-400',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/25',
    text: 'text-slate-500 dark:text-slate-400',
  },
}

export const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low']

export const STATUS_META: Record<
  TaskStatus,
  { label: string; short: string; dot: string; badge: string; bar: string }
> = {
  todo: {
    label: 'Todo',
    short: 'Todo',
    dot: 'bg-slate-400',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/25',
    bar: '#94a3b8',
  },
  'in-progress': {
    label: 'In Progress',
    short: 'In Progress',
    dot: 'bg-blue-500',
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/25',
    bar: '#3b82f6',
  },
  'in-review': {
    label: 'In Review',
    short: 'Review',
    dot: 'bg-violet-500',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25',
    bar: '#8b5cf6',
  },
  completed: {
    label: 'Completed',
    short: 'Done',
    dot: 'bg-emerald-500',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
    bar: '#10b981',
  },
}

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in-progress', 'in-review', 'completed']

export const STORAGE_KEY = 'taskflow:v1'
export const APP_VERSION = 1

export const DEFAULT_SETTINGS = {
  theme: 'light' as const,
  workspaceName: 'Northwind Studio',
  userName: 'Alex Morgan',
  userEmail: 'alex@northwind.studio',
  userRole: 'Product Lead',
}
