import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

export const DB_NAME = 'diagram-generator'
export const DB_VERSION = 2
export const PROJECTS_STORE = 'projects'
export const FONTS_STORE = 'fonts'
export const SCHEMA_VERSION = 1 as const

export type StoredFontRecord = {
  id: string
  family: string
  format: 'woff2' | 'truetype'
  data: ArrayBuffer
}

export type StoredProjectRecord = {
  schemaVersion: typeof SCHEMA_VERSION
  id: string
  name: string
  charts: unknown[]
  globalStyle?: unknown
  createdAt?: string
  updatedAt?: string
}

interface PersistenceDB extends DBSchema {
  projects: {
    key: string
    value: StoredProjectRecord
  }
  fonts: {
    key: string
    value: StoredFontRecord
  }
}

let dbPromise: Promise<IDBPDatabase<PersistenceDB>> | null = null
let dbInstance: IDBPDatabase<PersistenceDB> | null = null

export function openPersistenceDb(): Promise<IDBPDatabase<PersistenceDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PersistenceDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
          db.createObjectStore(PROJECTS_STORE)
        }
        if (oldVersion < 2 && !db.objectStoreNames.contains(FONTS_STORE)) {
          db.createObjectStore(FONTS_STORE)
        }
      },
    }).then((db) => {
      dbInstance = db
      return db
    })
  }
  return dbPromise
}

export async function closePersistenceDb(): Promise<void> {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
  dbPromise = null
}
