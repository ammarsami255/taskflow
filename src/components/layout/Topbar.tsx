import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronRight,
  Keyboard,
  Menu as MenuIcon,
  Monitor,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sun,
} from 'lucide-react'
import { useStore } from '../../store/AppStore'
import { useTaskEditor } from '../../features/tasks/TaskEditor'
import { Button } from '../ui/Button'
import { Kbd } from '../ui/Kbd'
import { Menu } from '../ui/Menu'
import { Avatar } from '../ui/Avatar'
import { Dialog } from '../ui/Dialog'
import { isMacPlatform } from '../../lib/utils'
import type { ThemeMode } from '../../types'

const sectionLabels: Record<string, string> = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'My Tasks',
  '/board': 'Board',
  '/calendar': 'Calendar',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
}

function sectionFor(pathname: string): string {
  if (pathname.startsWith('/projects/')) return 'Project details'
  return sectionLabels[pathname] ?? 'Workspace'
}

export function Topbar({
  onOpenSidebar,
  onOpenPalette,
}: {
  onOpenSidebar: () => void
  onOpenPalette: () => void
}) {
  const { settings, updateSettings } = useStore()
  const { openNew } = useTaskEditor()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const theme = settings.theme

  const themeIcon =
    theme === 'light' ? (
      <Sun className="size-4" aria-hidden />
    ) : theme === 'dark' ? (
      <Moon className="size-4" aria-hidden />
    ) : (
      <Monitor className="size-4" aria-hidden />
    )

  const setTheme = (value: ThemeMode) => updateSettings({ theme: value })

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-canvas/85 px-3 backdrop-blur-md sm:px-5 lg:px-8">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
      >
        <MenuIcon className="size-[18px]" aria-hidden />
      </Button>

      <div className="hidden min-w-0 items-center gap-2 text-[13px] md:flex">
        <span className="truncate text-fg-subtle">{settings.workspaceName}</span>
        <ChevronRight className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
        <span className="truncate font-medium text-fg">{sectionFor(pathname)}</span>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={onOpenPalette}
          className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-[13px] text-fg-subtle shadow-xs transition-colors hover:border-border-strong hover:text-fg-muted lg:flex xl:w-64"
        >
          <Search className="size-4 shrink-0" aria-hidden />
          <span className="flex-1 truncate text-left">Search or jump to…</span>
          <Kbd>{isMacPlatform() ? '⌘K' : 'Ctrl K'}</Kbd>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenPalette}
          aria-label="Search workspace"
        >
          <Search className="size-[18px]" aria-hidden />
        </Button>

        <Menu
          items={[
            {
              label: 'Light',
              icon: <Sun className="size-3.5" aria-hidden />,
              active: theme === 'light',
              onSelect: () => setTheme('light'),
            },
            {
              label: 'Dark',
              icon: <Moon className="size-3.5" aria-hidden />,
              active: theme === 'dark',
              onSelect: () => setTheme('dark'),
            },
            {
              label: 'System',
              icon: <Monitor className="size-3.5" aria-hidden />,
              active: theme === 'system',
              onSelect: () => setTheme('system'),
            },
          ]}
          menuClassName="min-w-40"
          renderTrigger={(props) => (
            <Button {...props} variant="ghost" size="icon" aria-label="Change theme">
              {themeIcon}
            </Button>
          )}
        />

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="size-4" aria-hidden />}
          onClick={() => openNew()}
          className="hidden sm:inline-flex"
        >
          New task
        </Button>
        <Button
          variant="primary"
          size="icon-sm"
          onClick={() => openNew()}
          className="sm:hidden"
          aria-label="New task"
        >
          <Plus className="size-4" aria-hidden />
        </Button>

        <Menu
          items={[
            {
              label: 'Profile & settings',
              icon: <SettingsIcon className="size-3.5" aria-hidden />,
              onSelect: () => navigate('/settings'),
            },
            {
              label: 'Keyboard shortcuts',
              icon: <Keyboard className="size-3.5" aria-hidden />,
              onSelect: () => setShortcutsOpen(true),
            },
          ]}
          renderTrigger={(props) => (
            <button
              {...props}
              type="button"
              className="ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              aria-label="Account menu"
            >
              <Avatar name={settings.userName} size="sm" />
            </button>
          )}
        />
      </div>

      <Dialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Keyboard shortcuts"
        description="Move quickly without leaving the keyboard."
        size="sm"
      >
        <ul className="divide-y divide-border">
          {[
            { label: 'Open search & commands', keys: [isMacPlatform() ? '⌘' : 'Ctrl', 'K'] },
            { label: 'Create a new task', keys: ['N'] },
            { label: 'Move between results', keys: ['↑', '↓'] },
            { label: 'Open the selected result', keys: ['↵'] },
            { label: 'Close a dialog or menu', keys: ['Esc'] },
          ].map((shortcut) => (
            <li key={shortcut.label} className="flex items-center justify-between gap-4 py-2.5 text-[13px]">
              <span className="text-fg-muted">{shortcut.label}</span>
              <span className="flex items-center gap-1">
                {shortcut.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </Dialog>
    </header>
  )
}
