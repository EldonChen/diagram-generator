import {
  parseProject,
  serializeProject,
  type Project,
} from '#/domain/models'

import {
  openPersistenceDb,
  PROJECTS_STORE,
  SCHEMA_VERSION,
  type StoredProjectRecord,
} from './database.ts'

function toStoredRecord(project: Project): StoredProjectRecord {
  const serialized = serializeProject(project) as Record<string, unknown>
  return {
    schemaVersion: SCHEMA_VERSION,
    ...serialized,
  } as StoredProjectRecord
}

function fromStoredRecord(record: StoredProjectRecord): Project {
  const { schemaVersion: _schemaVersion, ...projectData } = record
  return parseProject(projectData)
}

export async function saveProject(project: Project): Promise<void> {
  const db = await openPersistenceDb()
  await db.put(PROJECTS_STORE, toStoredRecord(project), project.id)
}

export async function loadProject(id: string): Promise<Project | null> {
  const db = await openPersistenceDb()
  const record = await db.get(PROJECTS_STORE, id)
  if (!record) {
    return null
  }
  return fromStoredRecord(record)
}
