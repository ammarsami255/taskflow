import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Columns3, ListChecks, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import type { Priority, TaskFilters, TaskStatus } from '../types'
import { useStore } from '../store/AppStore'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { PageHeader } from '../components/layout/PageHeader'
import { Card, EmptyState } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { TaskListHeader, TaskRow } from '../features/tasks/TaskRow'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER } from '../lib/constants'
import { filterTasks, isOverdue, sortTasks } from '../lib/selectors'
import { pluralize } from '../lib/utils'

const SORT_OPTIONS: { value: TaskFilters['sort']; label: string }[] = [
  { value: 'due-asc', label: 'Due date · soonest' },
  { value: 'due-desc', label: 'Due date · latest' },
  { value: 'priority', label: 'Priority · highest' },
  { value: 'status', label: 'Status' },
  { value: 'created', label: 'Recently created' },
]

function parseStatus(value: string | null): TaskStatus | 'all' {
  return value && STATUS_ORDER.includes(value as TaskStatus) ? (value as TaskStatus) : 'all'
}

function parsePriority(value: string | null): Priority | 'all' {
  return value && PRIORITY_ORDER.includes(value as Priority) ? (value as Priority) : 'all'
}

function parseSort(value: string | null): TaskFilters['sort'] {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as TaskFilters['sort'])
    : 'due-asc'
}

export function TasksPage() {
  const { tasks, projects } = useStore()
  const { openNew } = useTaskEditor()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('q') ?? ''
  const [search, setSearch] = useState(urlSearch)

  useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  useEffect(() => {
    if (search === urlSearch) return
    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (search) next.set('q', search)
          else next.delete('q')
          return next
        },
        { replace: true },
      )
    }, 220)
    return () => window.clearTimeout(timer)
  }, [search, urlSearch, setSearchParams])

  const filters: TaskFilters = {
    search,
    status: parseStatus(searchParams.get('status')),
    priority: parsePriority(searchParams.get('priority')),
    projectId: searchParams.get('project') ?? 'all',
    sort: parseSort(searchParams.get('sort')),
  }
  const overdueOnly = searchParams.get('overdue') === '1'
  const hasActiveFilters =
    search !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.projectId !== 'all' ||
    overdueOnly

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  const matched = filterTasks(tasks, filters, projects)
  const filtered = (overdueOnly ? matched.filter(isOverdue) : matched)
  const sorted = sortTasks(filtered, filters.sort)
  const activeProject = projects.find((project) => project.id === filters.projectId)

  const clearFilters = () => {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Tasks"
        description="Every task across every project, with the filters you need to decide what to do next."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Columns3 className="size-4" aria-hidden />}
              onClick={() => navigate('/board')}
            >
              Board view
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="size-4" aria-hidden />}
              onClick={() =>
                openNew(activeProject ? { projectId: activeProject.id } : undefined)
              }
            >
              New task
            </Button>
          </>
        }
      />

      <Card className="p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks, descriptions, or projects…"
              className="pl-8"
              aria-label="Search tasks"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Select
              value={filters.status}
              onChange={(event) => updateParam('status', event.target.value)}
              aria-label="Filter by status"
              className="w-full sm:w-auto"
              options={[
                { value: 'all', label: 'All statuses' },
                ...STATUS_ORDER.map((status) => ({
                  value: status,
                  label: STATUS_META[status].label,
                })),
              ]}
            />
            <Select
              value={filters.priority}
              onChange={(event) => updateParam('priority', event.target.value)}
              aria-label="Filter by priority"
              className="w-full sm:w-auto"
              options={[
                { value: 'all', label: 'All priorities' },
                ...PRIORITY_ORDER.map((priority) => ({
                  value: priority,
                  label: PRIORITY_META[priority].label,
                })),
              ]}
            />
            <Select
              value={filters.projectId}
              onChange={(event) => updateParam('project', event.target.value)}
              aria-label="Filter by project"
              containerClassName="col-span-2 sm:col-span-1"
              className="w-full sm:w-auto"
              options={[
                { value: 'all', label: 'All projects' },
                ...projects.map((project) => ({ value: project.id, label: project.name })),
              ]}
            />
            <Select
              value={filters.sort}
              onChange={(event) => updateParam('sort', event.target.value)}
              aria-label="Sort tasks"
              containerClassName="col-span-2 sm:col-span-1"
              className="w-full sm:w-auto"
              options={SORT_OPTIONS}
            />
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="size-3.5" aria-hidden />}
                onClick={clearFilters}
                className="col-span-2 justify-center sm:col-span-1"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {overdueOnly && (
        <div className="flex items-center gap-2.5 rounded-lg border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          <span className="flex-1 font-medium">
            Showing overdue tasks only. {pluralize(filtered.length, 'task')} need attention.
          </span>
          <button
            type="button"
            onClick={() => updateParam('overdue', '')}
            className="rounded-md p-1 transition-colors hover:bg-danger/10"
            aria-label="Show all tasks"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <SlidersHorizontal className="size-3.5" aria-hidden />
          {hasActiveFilters
            ? `${filtered.length} of ${pluralize(tasks.length, 'task')}`
            : `${pluralize(tasks.length, 'task')} in your workspace`}
          {activeProject && <span className="text-fg-muted">· {activeProject.name}</span>}
        </p>
      </div>

      {tasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="size-5" aria-hidden />}
            title="No tasks yet"
            description="Create a task to start tracking work. Tasks live inside projects, so make sure you have at least one project."
            action={
              <Button
                variant="primary"
                icon={<Plus className="size-4" aria-hidden />}
                onClick={() => openNew()}
              >
                Create a task
              </Button>
            }
          />
        </Card>
      ) : sorted.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search className="size-5" aria-hidden />}
            title="No tasks match these filters"
            description="Try a broader search or remove a filter to see more tasks."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear all filters
              </Button>
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <TaskListHeader />
          {sorted.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </Card>
      )}
    </div>
  )
}
