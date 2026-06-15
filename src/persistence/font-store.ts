import type { CustomFontMeta } from '#/domain/models/style.ts'

import {
  FONTS_STORE,
  openPersistenceDb,
  type StoredFontRecord,
} from './database.ts'

export async function saveFontRecord(record: StoredFontRecord): Promise<void> {
  const db = await openPersistenceDb()
  await db.put(FONTS_STORE, record, record.id)
}

export async function loadFontRecord(id: string): Promise<StoredFontRecord | null> {
  const db = await openPersistenceDb()
  const record = await db.get(FONTS_STORE, id)
  return record ?? null
}

export async function loadFontRecords(
  fonts: CustomFontMeta[],
): Promise<StoredFontRecord[]> {
  const records = await Promise.all(fonts.map((font) => loadFontRecord(font.id)))
  return records.filter((record): record is StoredFontRecord => record != null)
}
