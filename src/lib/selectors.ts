import type { Activity, AppState, Priority, Project, Task, TaskFilters, TaskStatus } from '../types'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_ORDER } from './constants'
import { diffDays, isoDaysAgo, lastNDays, toISODate, todayISO } from './date'

export function isOverdue(task: Task): boolean {
  return task.status !== 'completed' && task.dueDate !== null && task.dueDate < todayISO()
}

export function isDueToday(task: Task): boolean {
  return task.status !== 'completed' && task.dueDate === todayISO()
}

export function getProjectTasks(tasks: Task[], projectId: string): Task[] {
  return tasks.filter((task) => task.projectId === projectId)
}

export interface ProjectStats {
  total: number
  completed: number
  active: number
  overdue: number
  progress: number
  dueThisWeek: number
}

export function getProjectStats(tasks: Task[], projectId: string): ProjectStats {
  const projectTasks = getProjectTasks(tasks, projectId)
  const completed = projectTasks.filter((task) => task.status === 'completed').length
  const overdue = projectTasks.filter(isOverdue).length
  const today = todayISO()
  const dueThisWeek = projectTasks.filter(
    (task) =>
      task.status !== 'completed' &&
      task.dueDate !== null &&
      task.dueDate >= today &&
      diffDays(today, task.dueDate) <= 7,
  ).length
  return {
    total: projectTasks.length,
    completed,
    active: projectTasks.length - completed,
    overdue,
    progress: projectTasks.length === 0 ? 0 : Math.round((completed / projectTasks.length) * 100),
    dueThisWeek,
  }
}

export function sortTasks(tasks: Task[], sort: TaskFilters['sort']): Task[] {
  const sorted = [...tasks]
  switch (sort) {
    case 'due-asc':
      return sorted.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1
        if (b.status === 'completed' && a.status !== 'completed') return -1
        if (!a.dueDate && !b.dueDate) return a.order - b.order
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      })
    case 'due-desc':
      return sorted.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1
        if (b.status === 'completed' && a.status !== 'completed') return -1
        if (!a.dueDate && !b.dueDate) return a.order - b.order
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return b.dueDate.localeCompare(a.dueDate)
      })
    case 'priority':
      return sorted.sort((a, b) => {
        const diff = PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank
        if (diff !== 0) return diff
        return a.order - b.order
      })
    case 'status':
      return sorted.sort((a, b) => {
        const diff = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
        if (diff !== 0) return diff
        return a.order - b.order
      })
    case 'created':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    default:
      return sorted
  }
}

export function filterTasks(tasks: Task[], filters: TaskFilters, projects: Project[]): Task[] {
  const query = filters.search.trim().toLowerCase()
  const projectNames = new Map(projects.map((project) => [project.id, project.name.toLowerCase()]))

  return tasks.filter((task) => {
    if (filters.status !== 'all' && task.status !== filters.status) return false
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false
    if (filters.projectId !== 'all' && task.projectId !== filters.projectId) return false
    if (!query) return true
    return (
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      (projectNames.get(task.projectId)?.includes(query) ?? false)
    )
  })
}

export function getTaskCounts(tasks: Task[]): Record<TaskStatus, number> {
  return {
    todo: tasks.filter((task) => task.status === 'todo').length,
    'in-progress': tasks.filter((task) => task.status === 'in-progress').length,
    'in-review': tasks.filter((task) => task.status === 'in-review').length,
    completed: tasks.filter((task) => task.status === 'completed').length,
  }
}

export interface DashboardStats {
  activeProjects: number
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  dueToday: number
  inProgress: number
  completionRate: number
  completedThisWeek: number
  createdThisWeek: number
  streak: number
  weeklyChange: number
  projectsDueThisWeek: number
}

export function getDashboardStats(state: AppState): DashboardStats {
  const { tasks, projects } = state
  const completed = tasks.filter((task) => task.status === 'completed').length
  const week = lastNDays(7)
  const previousWeek = Array.from({ length: 7 }, (_, index) => isoDaysAgo(index + 7))
  const completedThisWeek = tasks.filter(
    (task) => task.completedAt && week.includes(toISODate(new Date(task.completedAt))),
  ).length
  const completedPreviousWeek = tasks.filter(
    (task) => task.completedAt && previousWeek.includes(toISODate(new Date(task.completedAt))),
  ).length
  const weeklyChange =
    completedPreviousWeek === 0
      ? completedThisWeek > 0
        ? 100
        : 0
      : Math.round(((completedThisWeek - completedPreviousWeek) / completedPreviousWeek) * 100)

  return {
    activeProjects: projects.length,
    totalTasks: tasks.length,
    completedTasks: completed,
    overdueTasks: tasks.filter(isOverdue).length,
    dueToday: tasks.filter(isDueToday).length,
    inProgress: tasks.filter((task) => task.status === 'in-progress').length,
    completionRate: tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100),
    completedThisWeek,
    createdThisWeek: tasks.filter(
      (task) => week.includes(toISODate(new Date(task.createdAt))),
    ).length,
    streak: getCompletionStreak(tasks),
    weeklyChange,
    projectsDueThisWeek: projects.filter(
      (project) =>
        project.deadline !== null &&
        project.deadline >= todayISO() &&
        diffDays(todayISO(), project.deadline) <= 7,
    ).length,
  }
}

export function getCompletionStreak(tasks: Task[]): number {
  const days = new Set(
    tasks
      .filter((task) => task.completedAt)
      .map((task) => toISODate(new Date(task.completedAt as string))),
  )
  let cursor = todayISO()
  if (!days.has(cursor)) {
    cursor = isoDaysAgo(1)
    if (!days.has(cursor)) return 0
  }
  let streak = 0
  while (days.has(cursor)) {
    streak += 1
    cursor = isoDaysAgo(streak)
  }
  return streak
}

export interface SeriesPoint {
  date: string
  completed: number
  created: number
}

export function getActivitySeries(tasks: Task[], days: number): SeriesPoint[] {
  const dates = lastNDays(days)
  const completedByDate = new Map<string, number>()
  const createdByDate = new Map<string, number>()
  for (const task of tasks) {
    if (task.completedAt) {
      const key = toISODate(new Date(task.completedAt))
      completedByDate.set(key, (completedByDate.get(key) ?? 0) + 1)
    }
    const createdKey = toISODate(new Date(task.createdAt))
    createdByDate.set(createdKey, (createdByDate.get(createdKey) ?? 0) + 1)
  }
  return dates.map((date) => ({
    date,
    completed: completedByDate.get(date) ?? 0,
    created: createdByDate.get(date) ?? 0,
  }))
}

export function getPriorityBreakdown(tasks: Task[]): { priority: Priority; count: number }[] {
  return PRIORITY_ORDER.map((priority) => ({
    priority,
    count: tasks.filter((task) => task.priority === priority).length,
  }))
}

export function getStatusBreakdown(tasks: Task[]): { status: TaskStatus; count: number }[] {
  return STATUS_ORDER.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }))
}

export interface DeadlineItem {
  task: Task
  project: Project
}

export function getUpcomingDeadlines(
  tasks: Task[],
  projects: Project[],
  limit = 6,
): DeadlineItem[] {
  const projectMap = new Map(projects.map((project) => [project.id, project]))
  return tasks
    .filter((task) => task.status !== 'completed' && task.dueDate !== null)
    .filter((task) => (task.dueDate as string) >= todayISO())
    .sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string))
    .slice(0, limit)
    .flatMap((task) => {
      const project = projectMap.get(task.projectId)
      return project ? [{ task, project }] : []
    })
}

export function getOverdueTasks(tasks: Task[], projects: Project[]): DeadlineItem[] {
  const projectMap = new Map(projects.map((project) => [project.id, project]))
  return tasks
    .filter(isOverdue)
    .sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string))
    .flatMap((task) => {
      const project = projectMap.get(task.projectId)
      return project ? [{ task, project }] : []
    })
}

export function getRecentActivity(state: AppState, limit = 8): Activity[] {
  return [...state.activities].sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}

export function getProjectProgressList(state: AppState): { project: Project; stats: ProjectStats }[] {
  return state.projects.map((project) => ({
    project,
    stats: getProjectStats(state.tasks, project.id),
  }))
}
