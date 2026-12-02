import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Columns3,
  FolderKanban,
  List,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useProjectEditor } from '../features/projects/ProjectEditor'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { KanbanBoard } from '../features/board/KanbanBoard'
import { TaskListHeader, TaskRow } from '../features/tasks/TaskRow'
import { Card, EmptyState, ProgressBar } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { ConfirmDialog } from '../components/ui/Dialog'
import { useToast } from '../components/ui/Toast'
import { getProjectStats, sortTasks } from '../lib/selectors'
import {
  diffDays,
  formatDateWithYear,
  formatDurationDays,
  relativeTime,
  todayISO,
} from '../lib/date'
import { PROJECT_COLOR_HEX } from '../lib/constants'
import { cn, pluralize } from '../lib/utils'

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { projects, tasks, deleteProject } = useStore()
  const { openEdit } = useProjectEditor()
  const { openNew } = useTaskEditor()
  const { toast } = useToast()
  const [view, setView] = useState<'board' | 'list'>('board')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'due-asc' | 'priority' | 'status'>('due-asc')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const project = projects.find((item) => item.id === projectId)

  if (!project) {
    return (
      <Card>
        <EmptyState
          icon={<FolderKanban className="size-5" aria-hidden />}
          title="Project not found"
          description="This project may have been deleted. Head back to your project list to pick another one."
          action={
            <Button variant="primary" onClick={() => navigate('/projects')}>
              Back to projects
            </Button>
          }
        />
      </Card>
    )
  }

  const stats = getProjectStats(tasks, project.id)
  const projectTasks = tasks.filter((task) => task.projectId === project.id)
  const q = query.trim().toLowerCase()
  const visibleTasks = projectTasks.filter(
    (task) =>
      !q || task.title.toLowerCase().includes(q) || task.description.toLowerCase().includes(q),
  )
  const sortedTasks = sortTasks(visibleTasks, sort)
  const hex = PROJECT_COLOR_HEX[project.color]
  const deadlineDays = project.deadline ? diffDays(todayISO(), project.deadline) : null

  const handleDelete = () => {
    const name = project.name
    const count = projectTasks.length
    deleteProject(project.id)
    toast({
      title: 'Project deleted',
      description: `${name}${count > 0 ? ` and ${pluralize(count, 'task')} removed` : ''}`,
      tone: 'info',
    })
    navigate('/projects')
  }

  return (
    <div className="space-y-5">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All projects
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          <span
            className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${hex}1f`, color: hex }}
            aria-hidden
          >
            <FolderKanban className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] text-fg">
              {project.name}
            </h1>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-fg-muted">
              {project.description || 'No description yet. Add one to give the team context.'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-fg-subtle">
              <span className="inline-flex items-center gap-1">
                <ListChecks className="size-3.5" aria-hidden />
                {pluralize(stats.total, 'task')}
              </span>
              {project.deadline ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-1',
                    deadlineDays !== null && deadlineDays < 0 && 'font-medium text-danger',
                  )}
                >
                  <CalendarClock className="size-3.5" aria-hidden />
                  {formatDateWithYear(project.deadline)} ·{' '}
                  {deadlineDays !== null ? formatDurationDays(deadlineDays) : ''}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="size-3.5" aria-hidden />
                  No deadline
                </span>
              )}
              <span>Updated {relativeTime(project.updatedAt)}</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Pencil className="size-3.5" aria-hidden />}
            onClick={() => openEdit(project)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-fg-subtle hover:bg-danger-soft hover:text-danger"
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete project"
          >
            <Trash2 className="size-4" aria-hidden />
          </Button>
          <Button
            variant="primary"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={() => openNew({ projectId: project.id })}
          >
            Add task
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-3.5">
          <p className="text-[11px] font-medium text-fg-muted">Progress</p>
          <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-fg">
            {stats.progress}%
          </p>
          <ProgressBar
            value={stats.progress}
            color={hex}
            size="sm"
            className="mt-2"
            label={`${project.name} progress`}
          />
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-medium text-fg-muted">Tasks</p>
          <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-fg">
            {stats.total}
          </p>
          <p className="mt-2 text-[11px] text-fg-subtle">{stats.active} still open</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-medium text-fg-muted">Completed</p>
          <p className="mt-1 flex items-center gap-1.5 text-xl font-semibold tabular-nums tracking-tight text-fg">
            {stats.completed}
            <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden />
          </p>
          <p className="mt-2 text-[11px] text-fg-subtle">{stats.dueThisWeek} due this week</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-medium text-fg-muted">Overdue</p>
          <p
            className={cn(
              'mt-1 flex items-center gap-1.5 text-xl font-semibold tabular-nums tracking-tight',
              stats.overdue > 0 ? 'text-danger' : 'text-fg',
            )}
          >
            {stats.overdue}
            {stats.overdue > 0 && <AlertTriangle className="size-3.5" aria-hidden />}
          </p>
          <p className="mt-2 text-[11px] text-fg-subtle">
            {stats.overdue > 0 ? 'Needs attention' : 'Nothing overdue'}
          </p>
        </Card>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          ariaLabel="Project view"
          value={view}
          onChange={setView}
          options={[
            { value: 'board', label: 'Board', icon: <Columns3 className="size-3.5" aria-hidden /> },
            { value: 'list', label: 'List', icon: <List className="size-3.5" aria-hidden /> },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-xs sm:w-56">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter tasks…"
              className="pl-8"
              aria-label="Filter project tasks"
            />
          </div>
          {view === 'list' && (
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              aria-label="Sort tasks"
              className="w-auto"
              options={[
                { value: 'due-asc', label: 'Due date' },
                { value: 'priority', label: 'Priority' },
                { value: 'status', label: 'Status' },
              ]}
            />
          )}
        </div>
      </div>

      {projectTasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="size-5" aria-hidden />}
            title="No tasks in this project yet"
            description="Break the work into clear, small tasks so progress is easy to see."
            action={
              <Button
                variant="primary"
                icon={<Plus className="size-4" aria-hidden />}
                onClick={() => openNew({ projectId: project.id })}
              >
                Add the first task
              </Button>
            }
          />
        </Card>
      ) : visibleTasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search className="size-5" aria-hidden />}
            title="No tasks match that filter"
            description="Try a different search term to find what you are looking for."
            action={
              <Button variant="secondary" onClick={() => setQuery('')}>
                Clear filter
              </Button>
            }
          />
        </Card>
      ) : view === 'board' ? (
        <KanbanBoard tasks={visibleTasks} projectId={project.id} showProject={false} />
      ) : (
        <Card className="overflow-hidden">
          <TaskListHeader showProject={false} />
          {sortedTasks.map((task) => (
            <TaskRow key={task.id} task={task} showProject={false} />
          ))}
        </Card>
      )}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete this project?"
        description={`"${project.name}" and ${pluralize(
          projectTasks.length,
          'task',
        )} will be permanently removed.`}
        confirmLabel="Delete project"
      />
    </div>
  )
}
