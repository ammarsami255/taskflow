import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import type {
  Activity,
  ActivityType,
  AppState,
  Priority,
  Project,
  Settings,
  Task,
  TaskStatus,
} from '../types'
import { APP_VERSION, DEFAULT_SETTINGS, STATUS_META, STORAGE_KEY } from '../lib/constants'
import { createSeedState } from '../lib/seed'
import { todayISO } from '../lib/date'
import { uid } from '../lib/utils'

type Action =
  | { type: 'project/add'; project: Project }
  | { type: 'project/update'; id: string; patch: Partial<Project> }
  | { type: 'project/delete'; id: string }
  | { type: 'task/add'; task: Task }
  | { type: 'task/update'; id: string; patch: Partial<Task> }
  | { type: 'task/delete'; id: string }
  | { type: 'task/duplicate'; id: string; newId: string }
  | { type: 'task/move'; id: string; status: TaskStatus; beforeId?: string | null }
  | { type: 'settings/update'; patch: Partial<Settings> }
  | { type: 'data/reset' }
  | { type: 'data/hydrate'; state: AppState }

const MAX_ACTIVITIES = 80

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) {
      return createSeedState()
    }
    return {
      version: APP_VERSION,
      projects: parsed.projects,
      tasks: parsed.tasks.map((task) => ({
        ...task,
        completedAt: task.status === 'completed' ? (task.completedAt ?? task.updatedAt) : null,
      })),
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    }
  } catch {
    return createSeedState()
  }
}

function makeActivity(
  type: ActivityType,
  message: string,
  options: { projectId?: string; taskId?: string; detail?: string } = {},
): Activity {
  return {
    id: uid('a'),
    type,
    message,
    at: new Date().toISOString(),
    ...options,
  }
}

function withActivity(state: AppState, activity: Activity): Activity[] {
  return [activity, ...state.activities].slice(0, MAX_ACTIVITIES)
}

function projectName(state: AppState, projectId: string): string {
  return state.projects.find((project) => project.id === projectId)?.name ?? 'Unknown project'
}

function nextOrder(tasks: Task[], status: TaskStatus): number {
  const orders = tasks.filter((task) => task.status === status).map((task) => task.order)
  return orders.length === 0 ? 0 : Math.max(...orders) + 1
}

function reorderColumn(
  tasks: Task[],
  taskId: string,
  status: TaskStatus,
  beforeId?: string | null,
): Task[] {
  const moving = tasks.find((task) => task.id === taskId)
  if (!moving) return tasks
  const column = tasks
    .filter((task) => task.status === status && task.id !== taskId)
    .sort((a, b) => a.order - b.order)
  const foundIndex = beforeId ? column.findIndex((task) => task.id === beforeId) : -1
  const target = foundIndex === -1 ? column.length : foundIndex
  column.splice(target, 0, { ...moving, status })
  const orderMap = new Map(column.map((task, position) => [task.id, position]))
  return tasks.map((task) =>
    orderMap.has(task.id)
      ? { ...task, status: task.id === taskId ? status : task.status, order: orderMap.get(task.id) as number }
      : task,
  )
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'project/add': {
      return {
        ...state,
        projects: [action.project, ...state.projects],
        activities: withActivity(
          state,
          makeActivity('project-created', `created project "${action.project.name}"`, {
            projectId: action.project.id,
          }),
        ),
      }
    }
    case 'project/update': {
      const existing = state.projects.find((project) => project.id === action.id)
      if (!existing) return state
      const updated = { ...existing, ...action.patch, updatedAt: new Date().toISOString() }
      return {
        ...state,
        projects: state.projects.map((project) => (project.id === action.id ? updated : project)),
        activities: withActivity(
          state,
          makeActivity('project-updated', `updated project "${updated.name}"`, {
            projectId: updated.id,
          }),
        ),
      }
    }
    case 'project/delete': {
      const project = state.projects.find((item) => item.id === action.id)
      if (!project) return state
      const removedTasks = state.tasks.filter((task) => task.projectId === action.id).length
      return {
        ...state,
        projects: state.projects.filter((item) => item.id !== action.id),
        tasks: state.tasks.filter((task) => task.projectId !== action.id),
        activities: withActivity(
          state,
          makeActivity('project-deleted', `deleted project "${project.name}"`, {
            detail: removedTasks > 0 ? `${removedTasks} tasks were archived` : undefined,
          }),
        ),
      }
    }
    case 'task/add': {
      const task: Task = {
        ...action.task,
        order: action.task.order ?? nextOrder(state.tasks, action.task.status),
      }
      return {
        ...state,
        tasks: [...state.tasks, task],
        activities: withActivity(
          state,
          makeActivity('task-created', `added "${task.title}" to ${projectName(state, task.projectId)}`, {
            projectId: task.projectId,
            taskId: task.id,
          }),
        ),
      }
    }
    case 'task/update': {
      const existing = state.tasks.find((task) => task.id === action.id)
      if (!existing) return state
      const now = new Date().toISOString()
      const patch = { ...action.patch }
      const statusChanged = patch.status !== undefined && patch.status !== existing.status
      const nextStatus = patch.status ?? existing.status

      if (statusChanged) {
        patch.order = nextOrder(
          state.tasks.filter((task) => task.id !== action.id),
          nextStatus,
        )
        patch.completedAt = nextStatus === 'completed' ? now : null
      } else if (existing.status === 'completed' && patch.completedAt === undefined) {
        patch.completedAt = existing.completedAt
      }

      const updated = { ...existing, ...patch, updatedAt: now }
      let activities = state.activities
      if (statusChanged) {
        if (nextStatus === 'completed') {
          activities = withActivity(
            state,
            makeActivity('task-completed', `completed "${updated.title}"`, {
              projectId: updated.projectId,
              taskId: updated.id,
            }),
          )
        } else if (existing.status === 'completed') {
          activities = withActivity(
            state,
            makeActivity('task-moved', `reopened "${updated.title}"`, {
              projectId: updated.projectId,
              taskId: updated.id,
              detail: `Moved to ${STATUS_META[nextStatus].label}`,
            }),
          )
        } else {
          activities = withActivity(
            state,
            makeActivity('task-moved', `moved "${updated.title}" to ${STATUS_META[nextStatus].label}`, {
              projectId: updated.projectId,
              taskId: updated.id,
            }),
          )
        }
      } else if (patch.title !== undefined && patch.title !== existing.title) {
        activities = withActivity(
          state,
          makeActivity('task-updated', `renamed task to "${updated.title}"`, {
            projectId: updated.projectId,
            taskId: updated.id,
          }),
        )
      }

      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.id ? updated : task)),
        activities,
      }
    }
    case 'task/delete': {
      const existing = state.tasks.find((task) => task.id === action.id)
      if (!existing) return state
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.id),
        activities: withActivity(
          state,
          makeActivity('task-deleted', `deleted "${existing.title}"`, {
            projectId: existing.projectId,
          }),
        ),
      }
    }
    case 'task/duplicate': {
      const existing = state.tasks.find((task) => task.id === action.id)
      if (!existing) return state
      const now = new Date().toISOString()
      const copy: Task = {
        ...existing,
        id: action.newId,
        title: `${existing.title} (copy)`,
        status: 'todo',
        completedAt: null,
        createdAt: now,
        updatedAt: now,
        order: nextOrder(state.tasks, 'todo'),
      }
      return {
        ...state,
        tasks: [...state.tasks, copy],
        activities: withActivity(
          state,
          makeActivity('task-created', `duplicated "${existing.title}"`, {
            projectId: copy.projectId,
            taskId: copy.id,
          }),
        ),
      }
    }
    case 'task/move': {
      const existing = state.tasks.find((task) => task.id === action.id)
      if (!existing) return state
      const statusChanged = existing.status !== action.status
      const now = new Date().toISOString()
      const tasks = reorderColumn(state.tasks, action.id, action.status, action.beforeId).map((task) =>
        task.id === action.id
          ? {
              ...task,
              updatedAt: now,
              completedAt:
                action.status === 'completed'
                  ? (existing.completedAt ?? now)
                  : statusChanged
                    ? null
                    : task.completedAt,
            }
          : task,
      )
      let activities = state.activities
      if (statusChanged) {
        activities =
          action.status === 'completed'
            ? withActivity(
                state,
                makeActivity('task-completed', `completed "${existing.title}"`, {
                  projectId: existing.projectId,
                  taskId: existing.id,
                }),
              )
            : withActivity(
                state,
                makeActivity(
                  'task-moved',
                  `moved "${existing.title}" to ${STATUS_META[action.status].label}`,
                  { projectId: existing.projectId, taskId: existing.id },
                ),
              )
      }
      return { ...state, tasks, activities }
    }
    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } }
    case 'data/reset':
      return createSeedState()
    case 'data/hydrate':
      return action.state
    default:
      return state
  }
}

export interface NewTaskInput {
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: Priority
  dueDate: string | null
}

export interface StoreContextValue {
  state: AppState
  projects: Project[]
  tasks: Task[]
  activities: Activity[]
  settings: Settings
  addProject: (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  addTask: (input: NewTaskInput) => Task
  updateTask: (id: string, patch: Partial<Task>) => void
  deleteTask: (id: string) => void
  duplicateTask: (id: string) => void
  moveTask: (id: string, status: TaskStatus, beforeId?: string | null) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetData: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage may be unavailable (private mode); the session still works in memory.
    }
  }, [state])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved =
        state.settings.theme === 'system'
          ? media.matches
            ? 'dark'
            : 'light'
          : state.settings.theme
      document.documentElement.setAttribute('data-theme', resolved)
      document.documentElement.style.colorScheme = resolved
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', resolved === 'dark' ? '#0a0c11' : '#ffffff')
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [state.settings.theme])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      try {
        const parsed = JSON.parse(event.newValue) as AppState
        if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
          dispatch({ type: 'data/hydrate', state: parsed })
        }
      } catch {
        // Ignore malformed external writes.
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addProject = useCallback((input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    const project: Project = { ...input, id: uid('p'), createdAt: now, updatedAt: now }
    dispatch({ type: 'project/add', project })
    return project
  }, [])

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    dispatch({ type: 'project/update', id, patch })
  }, [])

  const deleteProject = useCallback((id: string) => {
    dispatch({ type: 'project/delete', id })
  }, [])

  const addTask = useCallback((input: NewTaskInput) => {
    const now = new Date().toISOString()
    const task: Task = {
      ...input,
      id: uid('t'),
      createdAt: now,
      updatedAt: now,
      completedAt: input.status === 'completed' ? now : null,
      order: 0,
    }
    dispatch({ type: 'task/add', task })
    return task
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    dispatch({ type: 'task/update', id, patch })
  }, [])

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'task/delete', id })
  }, [])

  const duplicateTask = useCallback((id: string) => {
    dispatch({ type: 'task/duplicate', id, newId: uid('t') })
  }, [])

  const moveTask = useCallback((id: string, status: TaskStatus, beforeId?: string | null) => {
    dispatch({ type: 'task/move', id, status, beforeId })
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    dispatch({ type: 'settings/update', patch })
  }, [])

  const resetData = useCallback(() => {
    dispatch({ type: 'data/reset' })
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      projects: state.projects,
      tasks: state.tasks,
      activities: state.activities,
      settings: state.settings,
      addProject,
      updateProject,
      deleteProject,
      addTask,
      updateTask,
      deleteTask,
      duplicateTask,
      moveTask,
      updateSettings,
      resetData,
    }),
    [
      state,
      addProject,
      updateProject,
      deleteProject,
      addTask,
      updateTask,
      deleteTask,
      duplicateTask,
      moveTask,
      updateSettings,
      resetData,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within a StoreProvider')
  return context
}

export function useToday(): string {
  return todayISO()
}
