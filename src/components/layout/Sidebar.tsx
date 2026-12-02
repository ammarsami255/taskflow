import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
  Check,
  Columns3,
  Database,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  X,
} from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'
import { useStore } from '../../store/AppStore'
import { useProjectEditor } from '../../features/projects/ProjectEditor'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'
import { PROJECT_COLOR_HEX } from '../../lib/constants'

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-accent text-accent-fg shadow-xs',
        className,
      )}
      aria-hidden
    >
      <Check className="size-[18px]" strokeWidth={3} />
    </span>
  )
}

interface NavItem {
  to: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  end?: boolean
}

const primaryNav: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/board', label: 'Board', icon: Columns3 },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
]

function NavRow({
  item,
  collapsed,
  count,
  onNavigate,
}: {
  item: NavItem
  collapsed: boolean
  count?: number
  onNavigate?: () => void
}) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex h-9 items-center gap-2.5 rounded-lg text-[13px] font-medium transition-colors',
          collapsed ? 'justify-center px-0' : 'px-2.5',
          isActive
            ? 'bg-accent-soft text-accent'
            : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'size-[17px] shrink-0',
              isActive ? 'text-accent' : 'text-fg-subtle group-hover:text-fg-muted',
            )}
            aria-hidden
          />
          {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
          {!collapsed && count !== undefined && count > 0 && (
            <span
              className={cn(
                'rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                isActive ? 'bg-accent/10 text-accent' : 'bg-surface-2 text-fg-subtle',
              )}
            >
              {count}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

function SidebarContent({
  collapsed,
  onCollapse,
  onNavigate,
  onClose,
}: {
  collapsed: boolean
  onCollapse?: () => void
  onNavigate?: () => void
  onClose?: () => void
}) {
  const { projects, tasks, settings } = useStore()
  const { openNew: openNewProject } = useProjectEditor()
  const openTasks = tasks.filter((task) => task.status !== 'completed').length

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div
        className={cn(
          'flex h-14 shrink-0 items-center gap-2.5 border-b border-border',
          collapsed ? 'justify-center px-2' : 'px-3.5',
        )}
      >
        <Logo />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-fg">
              {settings.workspaceName}
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-fg-subtle">
              Workspace
            </p>
          </div>
        )}
        {onClose && (
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close navigation">
            <X className="size-4" aria-hidden />
          </Button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <nav aria-label="Primary" className="space-y-0.5">
          {primaryNav.map((item) => (
            <NavRow
              key={item.to}
              item={item}
              collapsed={collapsed}
              count={item.to === '/tasks' ? openTasks : item.to === '/projects' ? projects.length : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        {!collapsed && projects.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between px-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Projects
              </p>
              <button
                type="button"
                onClick={() => {
                  onNavigate?.()
                  openNewProject()
                }}
                className="rounded-md p-1 text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg"
                aria-label="Create project"
              >
                <Plus className="size-3.5" aria-hidden />
              </button>
            </div>
            <div className="mt-1 space-y-0.5">
              {projects.slice(0, 6).map((project) => {
                const remaining = tasks.filter(
                  (task) => task.projectId === project.id && task.status !== 'completed',
                ).length
                return (
                  <NavLink
                    key={project.id}
                    to={`/projects/${project.id}`}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group flex h-8 items-center gap-2.5 rounded-lg px-2 text-xs transition-colors',
                        isActive
                          ? 'bg-surface-2 font-medium text-fg'
                          : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                      )
                    }
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 truncate">{project.name}</span>
                    <span className="text-[10px] tabular-nums text-fg-subtle">{remaining}</span>
                  </NavLink>
                )
              })}
              {projects.length > 6 && (
                <NavLink
                  to="/projects"
                  onClick={onNavigate}
                  className="flex h-8 items-center rounded-lg px-2 pl-[18px] text-xs text-fg-subtle transition-colors hover:text-fg"
                >
                  View all projects
                </NavLink>
              )}
            </div>
          </div>
        )}
      </div>

      <div className={cn('shrink-0 border-t border-border', collapsed ? 'p-2' : 'p-2.5')}>
        <NavRow item={{ to: '/settings', label: 'Settings', icon: Settings }} collapsed={collapsed} onNavigate={onNavigate} />
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            className={cn(
              'mt-0.5 flex h-8 w-full items-center gap-2.5 rounded-lg text-xs font-medium text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg',
              collapsed ? 'justify-center px-0' : 'px-2.5',
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden />
            ) : (
              <>
                <PanelLeftClose className="size-4" aria-hidden />
                <span>Collapse</span>
              </>
            )}
          </button>
        )}
        {!collapsed && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-border bg-surface-2/60 px-2.5 py-2">
            <Database className="mt-0.5 size-3.5 shrink-0 text-fg-subtle" aria-hidden />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-fg-muted">Local workspace</p>
              <p className="text-[10px] leading-relaxed text-fg-subtle">Saved in this browser</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean
  onToggleCollapsed: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  return (
    <>
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-border transition-[width] duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <SidebarContent collapsed={collapsed} onCollapse={onToggleCollapsed} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-slate-950/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] animate-slide-in-left border-r border-border shadow-pop">
            <SidebarContent collapsed={false} onNavigate={onCloseMobile} onClose={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  )
}
