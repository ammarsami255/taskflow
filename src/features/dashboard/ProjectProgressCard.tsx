import { Link } from 'react-router-dom'
import { ChevronRight, FolderKanban } from 'lucide-react'
import type { ProjectStats } from '../../lib/selectors'
import type { Project } from '../../types'
import { useProjectEditor } from '../projects/ProjectEditor'
import { Card, CardHeader, EmptyState, ProgressBar } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { PROJECT_COLOR_HEX } from '../../lib/constants'

export function ProjectProgressCard({
  items,
}: {
  items: { project: Project; stats: ProjectStats }[]
}) {
  const { openNew } = useProjectEditor()

  return (
    <Card>
      <CardHeader
        title="Project progress"
        description="How each active project is tracking"
        action={
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted transition-colors hover:text-accent"
          >
            View all
            <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <div className="p-2 pt-2">
        {items.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="size-5" aria-hidden />}
            title="No projects yet"
            description="Projects give your tasks a home. Create one to get started."
            action={
              <Button variant="primary" size="sm" onClick={openNew}>
                Create a project
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map(({ project, stats }) => (
              <li key={project.id}>
                <Link
                  to={`/projects/${project.id}`}
                  className="group flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-surface-2/70"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-[13px] font-medium text-fg group-hover:text-accent">
                        {project.name}
                      </p>
                      <span className="shrink-0 text-[11px] tabular-nums text-fg-subtle">
                        {stats.completed}/{stats.total}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <ProgressBar
                        value={stats.progress}
                        color={PROJECT_COLOR_HEX[project.color]}
                        size="sm"
                        className="flex-1"
                        label={`${project.name} progress`}
                      />
                      <span className="w-8 shrink-0 text-right text-[11px] font-medium tabular-nums text-fg-muted">
                        {stats.progress}%
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className="size-4 shrink-0 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
