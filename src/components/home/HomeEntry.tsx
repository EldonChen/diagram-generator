import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { Button } from '#/components/ui/button.tsx'
import type { Project } from '#/domain/models'
import {
  loadProject,
  loadUiPreferences,
  saveProject,
  saveUiPreferences,
} from '#/persistence/index.ts'
import { createDefaultProject } from '#/store/editor-store.ts'

export async function loadRecentProject(): Promise<Project | null> {
  const { lastProjectId } = loadUiPreferences()
  if (!lastProjectId) {
    return null
  }
  return loadProject(lastProjectId)
}

export async function createNewProject(): Promise<Project> {
  const project = createDefaultProject()
  await saveProject(project)
  saveUiPreferences({ lastProjectId: project.id })
  return project
}

function formatChartCount(count: number): string {
  return count === 1 ? '1 chart' : `${count} charts`
}

export function HomeEntry() {
  const navigate = useNavigate()
  const [recentProject, setRecentProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    let cancelled = false

    void loadRecentProject().then((project) => {
      if (!cancelled) {
        setRecentProject(project)
        setIsLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleCreateProject(): Promise<void> {
    setIsCreating(true)
    await createNewProject()
    navigate({ to: '/editor' })
  }

  function handleContinueEditing(project: Project): void {
    saveUiPreferences({ lastProjectId: project.id })
    navigate({ to: '/editor' })
  }

  if (isLoading) {
    return (
      <div className="flex h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  if (isCreating) {
    return (
      <div className="flex h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Creating project…
      </div>
    )
  }

  return (
    <div className="flex h-svh flex-col items-center justify-center bg-background p-8">
      <div className="w-full max-w-md space-y-8">
        <header className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Diagram Generator</h1>
          <p className="text-sm text-muted-foreground">
            Create parameterised structure diagrams for your documents.
          </p>
        </header>

        {recentProject ? (
          <section aria-label="Recent project" className="space-y-4">
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Recent project
            </h2>
            <button
              type="button"
              onClick={() => handleContinueEditing(recentProject)}
              className="w-full rounded-lg border bg-background p-4 text-left shadow-xs transition-colors hover:bg-accent"
            >
              <p className="font-medium">{recentProject.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatChartCount(recentProject.charts.length)}
              </p>
            </button>
          </section>
        ) : (
          <section aria-label="Get started" className="space-y-4 text-center">
            <p className="text-muted-foreground">
              No recent project yet. Create one to get started.
            </p>
          </section>
        )}

        <Button className="w-full" onClick={() => void handleCreateProject()}>
          {recentProject ? 'New project' : 'Create project'}
        </Button>
      </div>
    </div>
  )
}
