import { useEffect, useState, type ReactNode } from 'react'
import {
  Check,
  Download,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  UserRound,
  Briefcase,
  Database,
} from 'lucide-react'
import type { ThemeMode } from '../types'
import { useStore } from '../store/AppStore'
import { PageHeader } from '../components/layout/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import { Avatar } from '../components/ui/Avatar'
import { ConfirmDialog } from '../components/ui/Dialog'
import { useToast } from '../components/ui/Toast'
import { todayISO } from '../lib/date'
import { cn } from '../lib/utils'

const THEMES: {
  value: ThemeMode
  label: string
  icon: typeof Sun
  preview: { bg: string; sidebar: string; bar: string; border: string }
}[] = [
  {
    value: 'light',
    label: 'Light',
    icon: Sun,
    preview: { bg: '#f6f7f9', sidebar: '#ffffff', bar: '#e5e7eb', border: '#e5e7eb' },
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: Moon,
    preview: { bg: '#0a0c11', sidebar: '#11141b', bar: '#242a36', border: '#242a36' },
  },
  {
    value: 'system',
    label: 'System',
    icon: Monitor,
    preview: { bg: '#f6f7f9', sidebar: '#ffffff', bar: '#e5e7eb', border: '#e5e7eb' },
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SettingsPage() {
  const { state, settings, projects, tasks, updateSettings, resetData } = useStore()
  const { toast } = useToast()

  const [name, setName] = useState(settings.userName)
  const [email, setEmail] = useState(settings.userEmail)
  const [role, setRole] = useState(settings.userRole)
  const [workspace, setWorkspace] = useState(settings.workspaceName)
  const [profileErrors, setProfileErrors] = useState<{ name?: string; email?: string }>({})
  const [workspaceError, setWorkspaceError] = useState('')
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => {
    setName(settings.userName)
    setEmail(settings.userEmail)
    setRole(settings.userRole)
    setWorkspace(settings.workspaceName)
  }, [settings.userName, settings.userEmail, settings.userRole, settings.workspaceName])

  const profileDirty =
    name !== settings.userName || email !== settings.userEmail || role !== settings.userRole
  const workspaceDirty = workspace !== settings.workspaceName
  const storageSize = (new Blob([JSON.stringify(state)]).size / 1024).toFixed(1)

  const saveProfile = () => {
    const nextErrors: typeof profileErrors = {}
    if (!name.trim()) nextErrors.name = 'Your name cannot be empty.'
    if (!email.trim()) nextErrors.email = 'Add an email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    setProfileErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    updateSettings({
      userName: name.trim(),
      userEmail: email.trim(),
      userRole: role.trim(),
    })
    toast({ title: 'Profile updated', description: 'Your workspace profile is up to date.' })
  }

  const saveWorkspace = () => {
    if (!workspace.trim()) {
      setWorkspaceError('Workspace name cannot be empty.')
      return
    }
    if (workspace.trim().length > 40) {
      setWorkspaceError('Keep the workspace name under 40 characters.')
      return
    }
    setWorkspaceError('')
    updateSettings({ workspaceName: workspace.trim() })
    toast({ title: 'Workspace updated', description: workspace.trim() })
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `taskflow-workspace-${todayISO()}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    toast({
      title: 'Workspace exported',
      description: 'A JSON snapshot has been downloaded.',
      tone: 'info',
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title="Settings"
        description="Tune the workspace to your taste. Everything is stored locally in this browser."
      />

      <SettingsSection
        icon={<Palette className="size-4" aria-hidden />}
        title="Appearance"
        description="Choose how TaskFlow looks. The preference applies instantly and is remembered."
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map((theme) => {
            const Icon = theme.icon
            const selected = settings.theme === theme.value
            return (
              <button
                key={theme.value}
                type="button"
                onClick={() => updateSettings({ theme: theme.value })}
                aria-pressed={selected}
                className={cn(
                  'group rounded-xl border p-2.5 text-left transition-all',
                  selected
                    ? 'border-accent ring-2 ring-accent/20'
                    : 'border-border hover:border-border-strong hover:shadow-card',
                )}
              >
                <div
                  className="relative flex h-[70px] gap-1.5 overflow-hidden rounded-lg border p-2"
                  style={{ backgroundColor: theme.preview.bg, borderColor: theme.preview.border }}
                  aria-hidden
                >
                  {theme.value === 'system' && (
                    <span
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(115deg, transparent 49.5%, rgba(0,0,0,0.35) 50%, #0a0c11 50%)',
                      }}
                    />
                  )}
                  <span
                    className="relative z-10 w-6 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: theme.preview.sidebar }}
                  />
                  <span className="relative z-10 flex-1 space-y-1.5">
                    <span
                      className="block h-1.5 w-2/3 rounded-full"
                      style={{ backgroundColor: theme.preview.bar }}
                    />
                    <span
                      className="block h-1.5 w-full rounded-full opacity-70"
                      style={{ backgroundColor: theme.preview.bar }}
                    />
                    <span className="flex gap-1 pt-0.5">
                      <span className="h-4 w-8 rounded-[2px] bg-accent" />
                      <span
                        className="h-4 flex-1 rounded-[2px]"
                        style={{ backgroundColor: theme.preview.bar }}
                      />
                    </span>
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 px-0.5">
                  <Icon className="size-3.5 text-fg-muted" aria-hidden />
                  <span className="text-xs font-medium text-fg">{theme.label}</span>
                  {selected && <Check className="ml-auto size-3.5 text-accent" aria-hidden />}
                </div>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] text-fg-subtle">
          System follows your operating system&apos;s light or dark preference.
        </p>
      </SettingsSection>

      <SettingsSection
        icon={<UserRound className="size-4" aria-hidden />}
        title="Profile"
        description="This is how you appear across the workspace and in activity updates."
      >
        <div className="mb-5 flex items-center gap-3.5 rounded-xl border border-border bg-surface-2/50 p-3.5">
          <Avatar name={name || 'You'} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg">{name.trim() || 'Your name'}</p>
            <p className="truncate text-xs text-fg-muted">{role.trim() || 'Add a role'}</p>
            <p className="truncate text-[11px] text-fg-subtle">{email.trim() || 'Add an email'}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="settings-name" error={profileErrors.name} required>
            <Input
              id="settings-name"
              value={name}
              maxLength={60}
              invalid={Boolean(profileErrors.name)}
              onChange={(event) => {
                setName(event.target.value)
                if (profileErrors.name) setProfileErrors((current) => ({ ...current, name: undefined }))
              }}
            />
          </Field>
          <Field label="Email address" htmlFor="settings-email" error={profileErrors.email} required>
            <Input
              id="settings-email"
              type="email"
              value={email}
              invalid={Boolean(profileErrors.email)}
              onChange={(event) => {
                setEmail(event.target.value)
                if (profileErrors.email) {
                  setProfileErrors((current) => ({ ...current, email: undefined }))
                }
              }}
            />
          </Field>
          <Field label="Role" htmlFor="settings-role" hint="Optional. Shown under your name.">
            <Input
              id="settings-role"
              value={role}
              maxLength={60}
              placeholder="e.g. Product Lead"
              onChange={(event) => setRole(event.target.value)}
            />
          </Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="primary" onClick={saveProfile} disabled={!profileDirty}>
            Save profile
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection
        icon={<Briefcase className="size-4" aria-hidden />}
        title="Workspace"
        description="The name shown in the sidebar and top navigation."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Workspace name" htmlFor="settings-workspace" error={workspaceError} className="flex-1">
            <Input
              id="settings-workspace"
              value={workspace}
              maxLength={50}
              invalid={Boolean(workspaceError)}
              onChange={(event) => {
                setWorkspace(event.target.value)
                if (workspaceError) setWorkspaceError('')
              }}
            />
          </Field>
          <Button variant="primary" onClick={saveWorkspace} disabled={!workspaceDirty}>
            Save workspace
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <WorkspaceStat label="Projects" value={projects.length} />
          <WorkspaceStat label="Tasks" value={tasks.length} />
          <WorkspaceStat label="Activities" value={state.activities.length} />
        </div>
      </SettingsSection>

      <SettingsSection
        icon={<Database className="size-4" aria-hidden />}
        title="Data"
        description="Your workspace lives in this browser. Export a backup or restore the sample workspace."
      >
        <div className="space-y-3">
          <div className="flex flex-col gap-3 rounded-lg border border-border p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-fg">Export workspace</p>
              <p className="mt-0.5 text-xs text-fg-muted">
                Download every project, task, and activity as JSON.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="size-3.5" aria-hidden />}
              onClick={exportData}
            >
              Export JSON
            </Button>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-danger/20 bg-danger-soft/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-fg">Reset to sample workspace</p>
              <p className="mt-0.5 text-xs text-fg-muted">
                Replaces all current projects and tasks with the original demo data.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<RotateCcw className="size-3.5" aria-hidden />}
              className="border-danger/25 text-danger hover:bg-danger-soft"
              onClick={() => setResetOpen(true)}
            >
              Reset data
            </Button>
          </div>
          <p className="text-[11px] text-fg-subtle">
            {storageSize} KB stored locally · no account, server, or network requests required.
          </p>
        </div>
      </SettingsSection>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetData()
          toast({
            title: 'Sample workspace restored',
            description: 'Projects, tasks, and activity have been reset.',
            tone: 'info',
          })
        }}
        title="Reset the workspace?"
        description="Every project and task you have created will be replaced by the original sample data."
        confirmLabel="Reset workspace"
      />
    </div>
  )
}

function SettingsSection({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <Card>
      <div className="flex items-start gap-3 border-b border-border p-5">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-fg-muted">
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-[-0.01em] text-fg">{title}</h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">{description}</p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  )
}

function WorkspaceStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2/50 p-3">
      <p className="text-lg font-semibold tabular-nums tracking-tight text-fg">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-fg-subtle">{label}</p>
    </div>
  )
}
