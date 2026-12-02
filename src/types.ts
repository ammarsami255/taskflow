export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export type TaskStatus = 'todo' | 'in-progress' | 'in-review' | 'completed'

export type ProjectColor =
  | 'indigo'
  | 'violet'
  | 'blue'
  | 'teal'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'orange'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface Project {
  id: string
  name: string
  description: string
  color: ProjectColor
  deadline: string | null
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: Priority
  dueDate: string | null
  createdAt: string
  updatedAt: string
  completedAt: string | null
  order: number
}

export type ActivityType =
  | 'task-created'
  | 'task-updated'
  | 'task-completed'
  | 'task-deleted'
  | 'task-moved'
  | 'project-created'
  | 'project-updated'
  | 'project-deleted'

export interface Activity {
  id: string
  type: ActivityType
  message: string
  detail?: string
  at: string
  projectId?: string
  taskId?: string
}

export interface Settings {
  theme: ThemeMode
  workspaceName: string
  userName: string
  userEmail: string
  userRole: string
}

export interface AppState {
  version: number
  projects: Project[]
  tasks: Task[]
  activities: Activity[]
  settings: Settings
}

export interface TaskFilters {
  search: string
  status: TaskStatus | 'all'
  priority: Priority | 'all'
  projectId: string | 'all'
  sort: 'due-asc' | 'due-desc' | 'priority' | 'created' | 'status'
}
