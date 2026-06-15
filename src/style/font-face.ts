import type { CustomFontMeta } from '#/domain/models/style.ts'
import type { StoredFontRecord } from '#/persistence/database.ts'

const injectedStyleIds = new Set<string>()

const MIME_BY_FORMAT: Record<CustomFontMeta['format'], string> = {
  woff2: 'font/woff2',
  truetype: 'font/ttf',
}

const CSS_FORMAT_BY_FORMAT: Record<CustomFontMeta['format'], string> = {
  woff2: 'woff2',
  truetype: 'truetype',
}

export function getFontStyleElementId(fontId: string): string {
  return `custom-font-${fontId}`
}

export function injectFontFace(record: StoredFontRecord): void {
  const styleId = getFontStyleElementId(record.id)
  if (injectedStyleIds.has(styleId)) {
    return
  }

  const blob = new Blob([record.data], { type: MIME_BY_FORMAT[record.format] })
  const objectUrl = URL.createObjectURL(blob)
  const style = document.createElement('style')
  style.id = styleId
  style.textContent = `
@font-face {
  font-family: '${record.family}';
  src: url('${objectUrl}') format('${CSS_FORMAT_BY_FORMAT[record.format]}');
}
`
  document.head.appendChild(style)
  injectedStyleIds.add(styleId)
}

export async function injectProjectFonts(
  fonts: CustomFontMeta[] | undefined,
  loadRecords: (fonts: CustomFontMeta[]) => Promise<StoredFontRecord[]>,
): Promise<void> {
  if (!fonts?.length) {
    return
  }

  const records = await loadRecords(fonts)
  for (const record of records) {
    injectFontFace(record)
  }
}

export function clearInjectedFontFaces(): void {
  for (const styleId of injectedStyleIds) {
    document.getElementById(styleId)?.remove()
  }
  injectedStyleIds.clear()
}

export function parseFontFile(file: File): {
  family: string
  format: CustomFontMeta['format']
} | null {
  const lowerName = file.name.toLowerCase()
  if (lowerName.endsWith('.woff2')) {
    return {
      family: file.name.replace(/\.woff2$/i, ''),
      format: 'woff2',
    }
  }
  if (lowerName.endsWith('.ttf')) {
    return {
      family: file.name.replace(/\.ttf$/i, ''),
      format: 'truetype',
    }
  }
  return null
}
