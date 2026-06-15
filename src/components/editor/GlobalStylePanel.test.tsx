import 'fake-indexeddb/auto'

import { deleteDB } from 'idb'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import { GlobalStylePanel } from './GlobalStylePanel.tsx'
import { resolveChartStyle } from '#/style/resolve-style.ts'
import { getFontStyleElementId } from '#/style/font-face.ts'
import {
  createChart,
  editorStore,
  flushScheduledSave,
  hydrateEditorFromPersistence,
  resetEditorStore,
  setChartField,
  setGlobalStyleField,
  uploadProjectFont,
} from '#/store/editor-store.ts'
import { clearInjectedFontFaces } from '#/style/index.ts'
import {
  closePersistenceDb,
  DB_NAME,
  loadFontRecord,
  loadProject,
  saveProject,
  saveUiPreferences,
} from '#/persistence'

async function resetPersistenceState(): Promise<void> {
  await closePersistenceDb()
  await deleteDB(DB_NAME)
  localStorage.clear()
  clearInjectedFontFaces()
}

describe('style-customization', () => {
  beforeEach(async () => {
    resetEditorStore()
    await resetPersistenceState()
  })

  afterEach(async () => {
    await resetPersistenceState()
  })

  it('renders project-level palette and font controls', () => {
    render(<EditorShell />)

    expect(screen.getByText('Project style')).toBeTruthy()
    expect(screen.getByLabelText('Project palette 1')).toBeTruthy()
    expect(screen.getByLabelText('Default font')).toBeTruthy()
    expect(screen.getByText('Upload font (.woff2, .ttf)')).toBeTruthy()
  })

  it('persists global palette edits through IndexedDB', async () => {
    const project = editorStore.state.project
    await saveProject(project)
    saveUiPreferences({ lastProjectId: project.id })

    render(<EditorShell />)

    fireEvent.change(screen.getByLabelText('Project palette 1'), {
      target: { value: '#ff0000' },
    })
    await flushScheduledSave()

    resetEditorStore()
    await hydrateEditorFromPersistence()

    expect(editorStore.state.project.globalStyle?.palette?.[0]).toBe('#ff0000')
  })

  it('lets new charts inherit the project palette when they have no override', () => {
    setGlobalStyleField('palette', ['#111111', '#222222', '#333333', '#444444'])

    const chart = createChart('Inherited palette chart')

    const resolved = resolveChartStyle(editorStore.state.project, chart)
    expect(resolved.palette).toEqual(['#111111', '#222222', '#333333', '#444444'])
  })

  it('prefers chart palette override over project default', () => {
    setGlobalStyleField('palette', ['#111111', '#222222'])
    const chart = createChart('Override chart')
    setChartField('style.palette', ['#aaaaaa', '#bbbbbb'])

    const resolved = resolveChartStyle(editorStore.state.project, editorStore.state.project.charts.at(-1)!)
    expect(resolved.palette).toEqual(['#aaaaaa', '#bbbbbb'])
  })

  it('uploads a font, injects @font-face, and persists metadata plus binary', async () => {
    const project = editorStore.state.project
    await saveProject(project)
    saveUiPreferences({ lastProjectId: project.id })

    const fontBytes = new Uint8Array([0x00, 0x01, 0x02, 0x03])
    const file = new File([fontBytes], 'BrandFont.woff2', {
      type: 'font/woff2',
    })

    const meta = await uploadProjectFont(file)
    expect(meta).toEqual(
      expect.objectContaining({
        family: 'BrandFont',
        format: 'woff2',
      }),
    )
    expect(document.getElementById(getFontStyleElementId(meta!.id))).toBeTruthy()
    expect(editorStore.state.project.globalStyle?.fontFamily).toBe('BrandFont')
    expect(editorStore.state.project.globalStyle?.fonts).toHaveLength(1)

    await flushScheduledSave()

    const stored = await loadFontRecord(meta!.id)
    expect(stored?.family).toBe('BrandFont')
    expect(new Uint8Array(stored!.data)).toEqual(fontBytes)

    const loadedProject = await loadProject(project.id)
    expect(loadedProject?.globalStyle?.fonts?.[0]?.family).toBe('BrandFont')
  })

  it('re-injects uploaded fonts after hydrate', async () => {
    const project = editorStore.state.project
    const fontBytes = new Uint8Array([0x10, 0x20, 0x30])
    const file = new File([fontBytes], 'ReloadFont.ttf', { type: 'font/ttf' })

    const meta = await uploadProjectFont(file)
    await flushScheduledSave()
    clearInjectedFontFaces()

    await hydrateEditorFromPersistence()

    expect(document.getElementById(getFontStyleElementId(meta!.id))).toBeTruthy()
    expect(editorStore.state.project.globalStyle?.fontFamily).toBe('ReloadFont')
  })

  it('applies resolved fontFamily to preview label text', async () => {
    render(<EditorShell />)

    fireEvent.change(screen.getByLabelText('Default font'), {
      target: { value: 'Georgia, serif' },
    })

    await waitFor(() => {
      const label = screen.getByText('Foundation')
      expect(label.getAttribute('font-family')).toBe('Georgia, serif')
    })
  })

  it('adds a palette swatch when Add color is clicked', () => {
    render(<GlobalStylePanel />)

    const initialCount = screen.getAllByLabelText(/Project palette/).length
    fireEvent.click(screen.getByRole('button', { name: 'Add color' }))

    expect(screen.getAllByLabelText(/Project palette/)).toHaveLength(initialCount + 1)
    expect(editorStore.state.project.globalStyle?.palette).toHaveLength(initialCount + 1)
  })

  it('uploads a font through GlobalStylePanel file input', async () => {
    render(<GlobalStylePanel />)

    const fontBytes = new Uint8Array([0x00, 0x01, 0x02, 0x03])
    const file = new File([fontBytes], 'PanelFont.woff2', { type: 'font/woff2' })

    fireEvent.change(screen.getByLabelText('Upload font file'), {
      target: { files: [file] },
    })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'PanelFont' })).toBeTruthy()
    })
    expect(editorStore.state.project.globalStyle?.fontFamily).toBe('PanelFont')
  })

  it('selects an uploaded font from the quick-pick buttons', async () => {
    const fontBytes = new Uint8Array([0x0a, 0x0b])
    await uploadProjectFont(new File([fontBytes], 'PickMe.ttf', { type: 'font/ttf' }))
    setGlobalStyleField('fontFamily', 'Inter, sans-serif')

    render(<GlobalStylePanel />)
    fireEvent.click(screen.getByRole('button', { name: 'PickMe' }))

    expect(editorStore.state.project.globalStyle?.fontFamily).toBe('PickMe')
  })
})
