import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
  Columns3,
  CornerDownLeft,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  Plus,
  Search,
  Settings,
} from 'lucide-react'
import { useStore } from '../../store/AppStore'
import { useTaskEditor } from '../../features/tasks/TaskEditor'
import { useProjectEditor } from '../../features/projects/ProjectEditor'
import { STATUS_META, PROJECT_COLOR_HEX } from '../../lib/constants'
import { Kbd } from '../ui/Kbd'
import { cn } from '../../lib/utils'
import type { Project, Task } from '../../types'

interface CommandItem {
  key: string
  label: string
  hint?: string
  group: 'Actions' | 'Tasks' | 'Projects' | 'Navigation'
  icon: ReactNode
  action: () => void
}

function Highlight({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim()
  if (!trimmed) return <>{text}</>
  const index = text.toLowerCase().indexOf(trimmed.toLowerCase())
  if (index === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-accent/15 px-0.5 text-fg">
        {text.slice(index, index + trimmed.length)}
      </mark>
      {text.slice(index + trimmed.length)}
    </>
  )
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tasks, projects } = useStore()
  const { openNew, openEdit } = useTaskEditor()
  const { openNew: openNewProject } = useProjectEditor()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(timer)
  }, [open])

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase()
    const matches = (value: string) => value.toLowerCase().includes(q)
    const projectById = new Map(projects.map((project) => [project.id, project]))

    const actionCandidates: CommandItem[] = [
      {
        key: 'new-task',
        label: 'Create a new task',
        hint: 'Quick action',
        group: 'Actions',
        icon: <Plus className="size-3.5" aria-hidden />,
        action: () => openNew(),
      },
      {
        key: 'new-project',
        label: 'Create a new project',
        hint: 'Quick action',
        group: 'Actions',
        icon: <FolderKanban className="size-3.5" aria-hidden />,
        action: () => openNewProject(),
      },
    ]
    const actions = actionCandidates.filter((item) => !q || matches(item.label))

    const taskSources = [...tasks]
      .filter((task) =>
        !q
          ? task.status !== 'completed'
          : matches(task.title) ||
            matches(task.description) ||
            matches(projectById.get(task.projectId)?.name ?? ''),
      )
      .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'))
      .slice(0, q ? 6 : 4)

    const taskItems = taskSources.map<CommandItem>((task: Task) => ({
      key: `task-${task.id}`,
      label: task.title,
      hint: `${projectById.get(task.projectId)?.name ?? 'Unknown project'} · ${STATUS_META[task.status].label}`,
      group: 'Tasks',
      icon: <span className={cn('size-2 rounded-full', STATUS_META[task.status].dot)} />,
      action: () => openEdit(task),
    }))

    const projectItems = projects
      .filter((project) => !q || matches(project.name) || matches(project.description))
      .slice(0, q ? 4 : 3)
      .map<CommandItem>((project: Project) => ({
        key: `project-${project.id}`,
        label: project.name,
        hint: `${tasks.filter((task) => task.projectId === project.id).length} tasks`,
        group: 'Projects',
        icon: (
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
          />
        ),
        action: () => navigate(`/projects/${project.id}`),
      }))

    const navigationCandidates: CommandItem[] = [
      {
        key: 'nav-dashboard',
        label: 'Go to Dashboard',
        group: 'Navigation',
        icon: <LayoutDashboard className="size-3.5" aria-hidden />,
        action: () => navigate('/'),
      },
      {
        key: 'nav-projects',
        label: 'Go to Projects',
        group: 'Navigation',
        icon: <FolderKanban className="size-3.5" aria-hidden />,
        action: () => navigate('/projects'),
      },
      {
        key: 'nav-tasks',
        label: 'Go to My Tasks',
        group: 'Navigation',
        icon: <ListChecks className="size-3.5" aria-hidden />,
        action: () => navigate('/tasks'),
      },
      {
        key: 'nav-board',
        label: 'Go to Board',
        group: 'Navigation',
        icon: <Columns3 className="size-3.5" aria-hidden />,
        action: () => navigate('/board'),
      },
      {
        key: 'nav-calendar',
        label: 'Go to Calendar',
        group: 'Navigation',
        icon: <CalendarDays className="size-3.5" aria-hidden />,
        action: () => navigate('/calendar'),
      },
      {
        key: 'nav-analytics',
        label: 'Go to Analytics',
        group: 'Navigation',
        icon: <BarChart3 className="size-3.5" aria-hidden />,
        action: () => navigate('/analytics'),
      },
      {
        key: 'nav-settings',
        label: 'Go to Settings',
        group: 'Navigation',
        icon: <Settings className="size-3.5" aria-hidden />,
        action: () => navigate('/settings'),
      },
    ]
    const navigation = navigationCandidates.filter((item) => !q || matches(item.label))

    return [...actions, ...taskItems, ...projectItems, ...navigation]
  }, [query, tasks, projects, navigate, openNew, openNewProject, openEdit])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    document.getElementById(`command-item-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const execute = (item: CommandItem) => {
    onClose()
    item.action()
  }

  const groups: CommandItem['group'][] = ['Actions', 'Tasks', 'Projects', 'Navigation']

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh] sm:pt-[14vh]">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search workspace"
        className="relative flex w-full max-w-xl animate-scale-in flex-col overflow-hidden rounded-2xl border border-border bg-elevated shadow-pop"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-fg-subtle" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks, projects, or jump to a page…"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle"
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                if (items.length > 0) setActiveIndex((index) => (index + 1) % items.length)
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                if (items.length > 0) {
                  setActiveIndex((index) => (index - 1 + items.length) % items.length)
                }
              } else if (event.key === 'Enter') {
                event.preventDefault()
                const item = items[activeIndex]
                if (item) execute(item)
              }
            }}
            aria-label="Search tasks and projects"
            aria-controls="command-results"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div id="command-results" className="max-h-[min(420px,58vh)] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-3 flex size-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-fg-subtle">
                <Search className="size-4" aria-hidden />
              </div>
              <p className="text-sm font-medium text-fg">No results for “{query}”</p>
              <p className="mt-1 text-xs text-fg-muted">
                Try a task title, a project name, or a page like Calendar.
              </p>
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = items.filter((item) => item.group === group)
              if (groupItems.length === 0) return null
              return (
                <div key={group} className="mb-1.5">
                  <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                    {group}
                  </p>
                  <div className="space-y-0.5">
                    {groupItems.map((item) => {
                      const index = items.indexOf(item)
                      return (
                        <button
                          key={item.key}
                          id={`command-item-${index}`}
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => execute(item)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors',
                            index === activeIndex ? 'bg-accent-soft' : 'hover:bg-surface-2',
                          )}
                        >
                          <span
                            className={cn(
                              'flex size-6 shrink-0 items-center justify-center rounded-md border bg-surface',
                              index === activeIndex
                                ? 'border-accent/30 text-accent'
                                : 'border-border text-fg-muted',
                            )}
                          >
                            {item.icon}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-fg">
                              <Highlight text={item.label} query={query} />
                            </span>
                            {item.hint && (
                              <span className="block truncate text-[11px] text-fg-subtle">
                                {item.hint}
                              </span>
                            )}
                          </span>
                          {index === activeIndex && (
                            <CornerDownLeft
                              className="size-3.5 shrink-0 text-fg-subtle"
                              aria-hidden
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface-2/50 px-4 py-2 text-[10px] text-fg-subtle">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <Kbd>↵</Kbd>
              open
            </span>
          </span>
          <span>TaskFlow command menu</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
