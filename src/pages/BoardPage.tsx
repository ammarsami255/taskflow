import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Columns3, Plus, Search, X } from 'lucide-react'
import type { Priority } from '../types'
import { useStore } from '../store/AppStore'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { KanbanBoard } from '../features/board/KanbanBoard'
import { PageHeader } from '../components/layout/PageHeader'
import { Card, EmptyState } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER } from '../lib/constants'
import { getTaskCounts, isOverdue } from '../lib/selectors'
import { pluralize } from '../lib/utils'

function parsePriority(value: string | null): Priority | 'all' {
  return value && PRIORITY_ORDER.includes(value as Priority) ? (value as Priority) : 'all'
}

export function BoardPage() {
  const { tasks, projects } = useStore()
  const { openNew } = useTaskEditor()
  const [searchParams, setSearchParams] = useSearchParams()

  const projectId = searchParams.get('project') ?? 'all'
  const priority = parsePriority(searchParams.get('priority'))
  const urlQuery = searchParams.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  const hasFilters = projectId !== 'all' || priority !== 'all' || query.trim() !== ''

  useEffect(() => {
    setQuery(urlQuery)
  }, [urlQuery])

  useEffect(() => {
    if (query === urlQuery) return
    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (query) next.set('q', query)
          else next.delete('q')
          return next
        },
        { replace: true },
      )
    }, 220)
    return () => window.clearTimeout(timer)
  }, [query, urlQuery, setSearchParams])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  const q = query.trim().toLowerCase()
  const filtered = tasks.filter((task) => {
    if (projectId !== 'all' && task.projectId !== projectId) return false
    if (priority !== 'all' && task.priority !== priority) return false
    if (q && !task.title.toLowerCase().includes(q) && !task.description.toLowerCase().includes(q)) {
      return false
    }
    return true
  })
  const counts = getTaskCounts(filtered)
  const overdue = filtered.filter(isOverdue).length
  const activeProject = projects.find((project) => project.id === projectId)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Board"
        description="Move work through the pipeline. Drag cards between columns, or use a card menu for a keyboard-friendly move."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={() => openNew(activeProject ? { projectId: activeProject.id } : undefined)}
          >
            New task
          </Button>
        }
      />

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the board…"
              className="pl-8"
              aria-label="Search board tasks"
            />
          </div>
          <Select
            value={projectId}
            onChange={(event) => updateParam('project', event.target.value)}
            aria-label="Filter board by project"
            className="w-full sm:w-auto"
            options={[
              { value: 'all', label: 'All projects' },
              ...projects.map((project) => ({ value: project.id, label: project.name })),
            ]}
          />
          <Select
            value={priority}
            onChange={(event) => updateParam('priority', event.target.value)}
            aria-label="Filter board by priority"
            className="w-full sm:w-auto"
            options={[
              { value: 'all', label: 'All priorities' },
              ...PRIORITY_ORDER.map((item) => ({
                value: item,
                label: PRIORITY_META[item].label,
              })),
            ]}
          />
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              icon={<X className="size-3.5" aria-hidden />}
              onClick={() => {
                setQuery('')
                setSearchParams({}, { replace: true })
              }}
            >
              Clear
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-subtle">
          <span className="font-medium text-fg-muted">{pluralize(filtered.length, 'task')}</span>
          {STATUS_ORDER.filter((status) => counts[status] > 0).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span className={`size-1.5 rounded-full ${STATUS_META[status].dot}`} aria-hidden />
              {counts[status]} {STATUS_META[status].short.toLowerCase()}
            </span>
          ))}
          {overdue > 0 && (
            <span className="inline-flex items-center gap-1.5 font-medium text-danger">
              {overdue} overdue
            </span>
          )}
        </div>
      </div>

      {tasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Columns3 className="size-5" aria-hidden />}
            title="Your board is empty"
            description="Create a task to see it move through Todo, In Progress, In Review, and Completed."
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
      ) : (
        <KanbanBoard
          tasks={filtered}
          projectId={projectId === 'all' ? undefined : projectId}
          filtered={hasFilters}
        />
      )}
    </div>
  )
}
