import 'fake-indexeddb/auto'

import { deleteDB } from 'idb'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createNewProject,
  HomeEntry,
  loadRecentProject,
} from './HomeEntry.tsx'
import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'
import {
  closePersistenceDb,
  DB_NAME,
  saveProject,
  saveUiPreferences,
} from '#/persistence'

const navigateMock = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}))

async function resetPersistenceState(): Promise<void> {
  await closePersistenceDb()
  await deleteDB(DB_NAME)
  localStorage.clear()
}

describe('loadRecentProject', () => {
  beforeEach(async () => {
    await resetPersistenceState()
  })

  afterEach(async () => {
    await resetPersistenceState()
  })

  it('returns null when lastProjectId is missing', async () => {
    expect(await loadRecentProject()).toBeNull()
  })

  it('returns the project when lastProjectId exists in IDB', async () => {
    await saveProject(sampleProjectFixture)
    saveUiPreferences({ lastProjectId: sampleProjectFixture.id })

    const project = await loadRecentProject()
    expect(project?.id).toBe(sampleProjectFixture.id)
    expect(project?.name).toBe(sampleProjectFixture.name)
  })
})

describe('createNewProject', () => {
  beforeEach(async () => {
    await resetPersistenceState()
  })

  afterEach(async () => {
    await resetPersistenceState()
  })

  it('persists a default project and updates lastProjectId', async () => {
    const project = await createNewProject()

    expect(project.charts.length).toBeGreaterThanOrEqual(1)
    expect(localStorage.getItem('diagram-generator:ui-preferences')).toContain(project.id)
  })
})

describe('HomeEntry', () => {
  beforeEach(async () => {
    navigateMock.mockReset()
    await resetPersistenceState()
  })

  afterEach(async () => {
    await resetPersistenceState()
  })

  it('shows loading then empty state when no recent project', async () => {
    render(<HomeEntry />)

    expect(screen.getByText('Loading…')).toBeTruthy()

    await waitFor(() => {
      expect(screen.getByText(/No recent project yet/)).toBeTruthy()
    })
    expect(screen.getByRole('button', { name: 'Create project' })).toBeTruthy()
  })

  it('shows recent project card when lastProjectId resolves', async () => {
    await saveProject(sampleProjectFixture)
    saveUiPreferences({ lastProjectId: sampleProjectFixture.id })

    render(<HomeEntry />)

    await waitFor(() => {
      expect(screen.getByText(sampleProjectFixture.name)).toBeTruthy()
    })
    expect(screen.getByText(/3 charts/)).toBeTruthy()
  })

  it('navigates to /editor when creating a project', async () => {
    render(<HomeEntry />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Create project' })).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create project' }))

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({ to: '/editor' })
    })
  })

  it('navigates to /editor when continuing a recent project', async () => {
    await saveProject(sampleProjectFixture)
    saveUiPreferences({ lastProjectId: sampleProjectFixture.id })

    render(<HomeEntry />)

    await waitFor(() => {
      expect(screen.getByText(sampleProjectFixture.name)).toBeTruthy()
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: `${sampleProjectFixture.name} 3 charts`,
      }),
    )

    expect(navigateMock).toHaveBeenCalledWith({ to: '/editor' })
  })
})
