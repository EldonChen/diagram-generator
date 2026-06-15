import 'fake-indexeddb/auto'

import { deleteDB } from 'idb'
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'
import {
  cancelScheduledSave,
  createDefaultProject,
  editorStore,
  flushScheduledSave,
  hydrateEditorFromPersistence,
  renameChart,
  resetEditorStore,
  setChartField,
} from '#/store/editor-store.ts'
import {
  closePersistenceDb,
  DB_NAME,
  loadProject,
  loadUiPreferences,
  saveProject,
  saveUiPreferences,
} from '#/persistence'

async function resetPersistenceState(): Promise<void> {
  await closePersistenceDb()
  await deleteDB(DB_NAME)
  localStorage.clear()
}

describe('editor-persistence', () => {
  beforeEach(async () => {
    cancelScheduledSave()
    resetEditorStore()
    await resetPersistenceState()
  })

  afterEach(async () => {
    cancelScheduledSave()
    await resetPersistenceState()
  })

  it('hydrates the last saved project from IndexedDB', async () => {
    const storedProject = {
      ...sampleProjectFixture,
      charts: sampleProjectFixture.charts.map((chart, index) =>
        index === 0 ? { ...chart, name: 'Persisted Pyramid' } : chart,
      ),
    }

    await saveProject(storedProject)
    saveUiPreferences({ lastProjectId: storedProject.id })

    await hydrateEditorFromPersistence()

    expect(editorStore.state.project).toEqual(storedProject)
    expect(editorStore.state.activeChartId).toBe(storedProject.charts[0]!.id)
  })

  it('creates a default project when lastProjectId is missing', async () => {
    await hydrateEditorFromPersistence()

    expect(editorStore.state.project.charts).toHaveLength(1)
    expect(editorStore.state.project.charts[0]?.type).toBe('pyramid')
    expect(loadUiPreferences().lastProjectId).toBe(editorStore.state.project.id)

    const loaded = await loadProject(editorStore.state.project.id)
    expect(loaded).toEqual(editorStore.state.project)
  })

  it('creates a default project when IndexedDB has no matching record', async () => {
    saveUiPreferences({ lastProjectId: 'missing-project' })

    await hydrateEditorFromPersistence()

    expect(editorStore.state.project.id).not.toBe('missing-project')
    expect(editorStore.state.project.charts).toHaveLength(1)
    expect(loadUiPreferences().lastProjectId).toBe(editorStore.state.project.id)
  })

  it('syncs lastProjectId after debounced save', async () => {
    resetEditorStore()
    editorStore.setState({
      project: {
        ...sampleProjectFixture,
        charts: [sampleProjectFixture.charts[0]!],
      },
      activeChartId: sampleProjectFixture.charts[0]!.id,
    })

    setChartField('name', 'Saved title')
    await flushScheduledSave()

    expect(loadUiPreferences().lastProjectId).toBe(sampleProjectFixture.id)

    const loaded = await loadProject(sampleProjectFixture.id)
    expect(loaded?.charts[0]?.name).toBe('Saved title')
  })

  it('restores panelWidth on EditorShell mount', () => {
    saveUiPreferences({ panelWidth: 400 })

    render(<EditorShell />)

    const layout = screen.getByLabelText('Diagram preview').parentElement
    expect(layout).toBeTruthy()
    expect(layout?.getAttribute('data-panel-width')).toBe('400')
    expect(layout?.style.getPropertyValue('--editor-panel-width')).toBe('400px')
  })

  it('persists chart edits across hydrate cycles', async () => {
    const project = createDefaultProject()
    await saveProject(project)
    saveUiPreferences({ lastProjectId: project.id })

    await hydrateEditorFromPersistence()
    renameChart(project.charts[0]!.id, 'Renamed chart')
    await flushScheduledSave()

    resetEditorStore()
    await hydrateEditorFromPersistence()

    expect(editorStore.state.project.charts[0]?.name).toBe('Renamed chart')
  })
})
