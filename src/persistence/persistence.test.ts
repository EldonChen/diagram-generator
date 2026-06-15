import 'fake-indexeddb/auto'

import { deleteDB } from 'idb'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'
import { parseProject } from '#/domain/models'
import {
  closePersistenceDb,
  DB_NAME,
  loadProject,
  loadUiPreferences,
  saveProject,
  saveUiPreferences,
  SCHEMA_VERSION,
} from '#/persistence'

async function resetPersistenceState(): Promise<void> {
  await closePersistenceDb()
  await deleteDB(DB_NAME)
  localStorage.clear()
}

describe('persistence-core', () => {
  beforeEach(async () => {
    await resetPersistenceState()
  })

  afterEach(async () => {
    await resetPersistenceState()
  })

  it('round-trips a sample project with multiple charts through IndexedDB', async () => {
    await saveProject(sampleProjectFixture)

    const loaded = await loadProject(sampleProjectFixture.id)

    expect(loaded).toEqual(sampleProjectFixture)
    expect(loaded?.charts).toHaveLength(3)
    expect(loaded?.charts.map((chart) => chart.type)).toEqual([
      'pyramid',
      'funnel',
      'cycle',
    ])
  })

  it('stores schemaVersion 1 and validates with parseProject', async () => {
    await saveProject(sampleProjectFixture)

    const db = await import('#/persistence').then((m) => m.openPersistenceDb())
    const record = await db.get('projects', sampleProjectFixture.id)

    expect(record?.schemaVersion).toBe(SCHEMA_VERSION)

    const { schemaVersion, ...projectData } = record!
    expect(schemaVersion).toBe(1)
    expect(parseProject(projectData)).toEqual(sampleProjectFixture)
  })

  it('returns null when loading a missing project id', async () => {
    await expect(loadProject('missing-project')).resolves.toBeNull()
  })

  it('round-trips UI preferences for panelWidth and lastProjectId', () => {
    saveUiPreferences({
      panelWidth: 420,
      lastProjectId: 'project-001',
    })

    expect(loadUiPreferences()).toEqual({
      panelWidth: 420,
      lastProjectId: 'project-001',
    })
  })

  it('merges partial UI preference updates', () => {
    saveUiPreferences({ panelWidth: 360, lastProjectId: 'project-a' })
    saveUiPreferences({ panelWidth: 400 })

    expect(loadUiPreferences()).toEqual({
      panelWidth: 400,
      lastProjectId: 'project-a',
    })
  })
})
