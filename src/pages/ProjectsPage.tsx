import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarClock,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import type { Project } from '../types'
import { useStore } from '../store/AppStore'
import { useProjectEditor } from '../features/projects/ProjectEditor'
import { PageHeader } from '../components/layout/PageHeader'
import { Card, EmptyState, ProgressBar } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { Menu } from '../components/ui/Menu'
import { ConfirmDialog } from '../components/ui/Dialog'
import { useToast } from '../components/ui/Toast'
import { getProjectStats } from '../lib/selectors'
import { formatDurationDays, formatShortDate, relativeTime, diffDays, todayISO } from '../lib/date'
import { PROJECT_COLOR_HEX } from '../lib/constants'
import { cn, pluralize } from '../lib/utils'

type SortKey = 'recent' | 'progress' | 'deadline' | 'name'

export function ProjectsPage() {
  const { projects, tasks } = useStore()
  const { openNew, openEdit } = useProjectEditor()
  const { deleteProject } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('recent')
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null)

  const filtered = projects.filter((project) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return project.name.toLowerCase().includes(q) || project.description.toLowerCase().includes(q)
  })

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name)
    if (sort === 'progress') {
      return getProjectStats(tasks, b.id).progress - getProjectStats(tasks, a.id).progress
    }
    if (sort === 'deadline') {
      if (!a.deadline && !b.deadline) return a.name.localeCompare(b.name)
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return a.deadline.localeCompare(b.deadline)
    }
    return b.updatedAt.localeCompare(a.updatedAt)
  })

  const totalTasks = tasks.length
  const pendingDeleteTaskCount = pendingDelete
    ? tasks.filter((task) => task.projectId === pendingDelete.id).length
    : 0

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description="Every initiative in one place — with the tasks, deadlines, and progress that keep it moving."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={openNew}
          >
            New project
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects…"
              className="pl-8"
              aria-label="Search projects"
            />
          </div>
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            aria-label="Sort projects"
            className="w-auto"
            options={[
              { value: 'recent', label: 'Recently updated' },
              { value: 'progress', label: 'Progress' },
              { value: 'deadline', label: 'Deadline' },
              { value: 'name', label: 'Name' },
            ]}
          />
        </div>
        <p className="text-xs text-fg-subtle">
          {pluralize(sorted.length, 'project')} · {pluralize(totalTasks, 'task')}
        </p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderKanban className="size-5" aria-hidden />}
            title="Create your first project"
            description="Projects group related tasks, keep deadlines visible, and make progress easy to read."
            action={
              <Button variant="primary" onClick={openNew} icon={<Plus className="size-4" aria-hidden />}>
                New project
              </Button>
            }
          />
        </Card>
      ) : sorted.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search className="size-5" aria-hidden />}
            title="No projects match your search"
            description="Try a different name or clear the search to see every project."
            action={
              <Button variant="secondary" onClick={() => setQuery('')}>
                Clear search
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((project) => {
            const stats = getProjectStats(tasks, project.id)
            const hex = PROJECT_COLOR_HEX[project.color]
            return (
              <div key={project.id} className="relative">
                <Link
                  to={`/projects/${project.id}`}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  <Card className="group flex h-full flex-col overflow-hidden transition-all duration-150 hover:border-border-strong hover:shadow-hover">
                    <div className="h-1 w-full" style={{ backgroundColor: hex }} aria-hidden />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start gap-3">
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${hex}1f`, color: hex }}
                          aria-hidden
                        >
                          <FolderKanban className="size-[18px]" />
                        </span>
                        <div className="min-w-0 flex-1 pr-7">
                          <h2 className="truncate text-sm font-semibold tracking-[-0.01em] text-fg transition-colors group-hover:text-accent">
                            {project.name}
                          </h2>
                          <p className="mt-0.5 text-[11px] text-fg-subtle">
                            Updated {relativeTime(project.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 line-clamp-2 min-h-[34px] text-xs leading-relaxed text-fg-muted">
                        {project.description || 'No description yet.'}
                      </p>

                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-fg-muted">Progress</span>
                          <span className="font-semibold tabular-nums text-fg">{stats.progress}%</span>
                        </div>
                        <ProgressBar
                          value={stats.progress}
                          color={hex}
                          size="md"
                          className="mt-1.5"
                          label={`${project.name} progress`}
                        />
                      </div>

                      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-4 text-[11px] text-fg-subtle">
                        <span className="inline-flex items-center gap-1">
                          <span className="font-medium text-fg-muted">{stats.completed}</span>
                          of {stats.total} tasks
                        </span>
                        {project.deadline && (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1',
                              diffDays(todayISO(), project.deadline) < 0 && 'text-danger',
                            )}
                          >
                            <CalendarClock className="size-3" aria-hidden />
                            {formatShortDate(project.deadline)} ·{' '}
                            {formatDurationDays(diffDays(todayISO(), project.deadline))}
                          </span>
                        )}
                        {stats.overdue > 0 && (
                          <span className="inline-flex items-center gap-1 font-medium text-danger">
                            <AlertTriangle className="size-3" aria-hidden />
                            {stats.overdue} overdue
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </Link>
                <div className="absolute right-2.5 top-4">
                  <Menu
                    items={[
                      {
                        label: 'Edit project',
                        icon: <Pencil className="size-3.5" aria-hidden />,
                        onSelect: () => openEdit(project),
                      },
                      {
                        label: 'Delete project',
                        icon: <Trash2 className="size-3.5" aria-hidden />,
                        danger: true,
                        separator: true,
                        onSelect: () => setPendingDelete(project),
                      },
                    ]}
                    renderTrigger={(props) => (
                      <Button
                        {...props}
                        variant="ghost"
                        size="icon-sm"
                        className="size-7 text-fg-subtle"
                        aria-label={`Actions for ${project.name}`}
                      >
                        <MoreHorizontal className="size-4" aria-hidden />
                      </Button>
                    )}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteProject(pendingDelete.id)
          toast({
            title: 'Project deleted',
            description: `${pendingDelete.name}${
              pendingDeleteTaskCount > 0
                ? ` and ${pluralize(pendingDeleteTaskCount, 'task')} removed`
                : ''
            }`,
            tone: 'info',
          })
        }}
        title="Delete this project?"
        description={`"${pendingDelete?.name ?? ''}" and ${
          pendingDeleteTaskCount === 1
            ? 'its 1 task'
            : `its ${pendingDeleteTaskCount} tasks`
        } will be permanently removed.`}
        confirmLabel="Delete project"
      />
    </div>
  )
}
