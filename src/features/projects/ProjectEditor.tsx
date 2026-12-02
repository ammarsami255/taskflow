import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import type { Project, ProjectColor } from '../../types'
import { PROJECT_COLORS, PROJECT_COLOR_HEX } from '../../lib/constants'
import { useStore } from '../../store/AppStore'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Field, Input, Textarea } from '../../components/ui/Field'

interface ProjectEditorContextValue {
  openNew: () => void
  openEdit: (project: Project) => void
}

const ProjectEditorContext = createContext<ProjectEditorContextValue | null>(null)

export function ProjectEditorProvider({ children }: { children: ReactNode }) {
  const [editor, setEditor] = useState<{ project: Project | null } | null>(null)
  const openNew = useCallback(() => setEditor({ project: null }), [])
  const openEdit = useCallback((project: Project) => setEditor({ project }), [])
  const close = useCallback(() => setEditor(null), [])
  const value = useMemo(() => ({ openNew, openEdit }), [openNew, openEdit])

  return (
    <ProjectEditorContext.Provider value={value}>
      {children}
      {editor && <ProjectDialog project={editor.project} onClose={close} />}
    </ProjectEditorContext.Provider>
  )
}

export function useProjectEditor(): ProjectEditorContextValue {
  const context = useContext(ProjectEditorContext)
  if (!context) throw new Error('useProjectEditor must be used within a ProjectEditorProvider')
  return context
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { addProject, updateProject } = useStore()
  const { toast } = useToast()
  const isEdit = project !== null

  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [color, setColor] = useState<ProjectColor>(project?.color ?? 'indigo')
  const [deadline, setDeadline] = useState(project?.deadline ?? '')
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({})

  const submit = () => {
    const trimmedName = name.trim()
    const nextErrors: typeof errors = {}
    if (!trimmedName) nextErrors.name = 'Give your project a name.'
    else if (trimmedName.length > 40) nextErrors.name = 'Keep the name under 40 characters.'
    if (description.trim().length > 240) {
      nextErrors.description = 'Keep the description under 240 characters.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      name: trimmedName,
      description: description.trim(),
      color,
      deadline: deadline || null,
    }

    if (project) {
      updateProject(project.id, payload)
      toast({ title: 'Project updated', description: trimmedName })
    } else {
      addProject(payload)
      toast({ title: 'Project created', description: trimmedName })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEdit ? 'Edit project' : 'Create a project'}
      description={
        isEdit
          ? 'Refine the name, color, or deadline.'
          : 'Projects keep related tasks together in one place.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            {isEdit ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Project name" htmlFor="project-name" error={errors.name} required>
          <Input
            id="project-name"
            data-autofocus
            value={name}
            maxLength={60}
            placeholder="e.g. Website Redesign"
            invalid={Boolean(errors.name)}
            onChange={(event) => {
              setName(event.target.value)
              if (errors.name) setErrors((current) => ({ ...current, name: undefined }))
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                submit()
              }
            }}
          />
        </Field>

        <Field
          label="Description"
          htmlFor="project-description"
          error={errors.description}
          hint={`${description.length}/240 characters`}
        >
          <Textarea
            id="project-description"
            value={description}
            maxLength={280}
            placeholder="What is this project trying to achieve?"
            onChange={(event) => {
              setDescription(event.target.value)
              if (errors.description) {
                setErrors((current) => ({ ...current, description: undefined }))
              }
            }}
          />
        </Field>

        <Field label="Project color" htmlFor="project-color">
          <div
            className="flex flex-wrap gap-2"
            id="project-color"
            role="radiogroup"
            aria-label="Project color"
          >
            {PROJECT_COLORS.map((option) => (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={color === option.key}
                aria-label={option.label}
                title={option.label}
                onClick={() => setColor(option.key)}
                className="flex size-8 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                style={{
                  backgroundColor: option.hex,
                  boxShadow:
                    color === option.key
                      ? `0 0 0 2px var(--tf-elevated), 0 0 0 4px ${option.hex}`
                      : undefined,
                }}
              >
                {color === option.key && <Check className="size-4" strokeWidth={3} aria-hidden />}
              </button>
            ))}
          </div>
        </Field>

        <Field
          label="Deadline"
          htmlFor="project-deadline"
          hint="Optional target date for the whole project."
        >
          <Input
            id="project-deadline"
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />
        </Field>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2.5">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: PROJECT_COLOR_HEX[color] }}
            aria-hidden
          />
          <span className="text-xs text-fg-muted">
            Preview: <span className="font-medium text-fg">{name.trim() || 'Untitled project'}</span>
          </span>
        </div>
      </div>
    </Dialog>
  )
}
