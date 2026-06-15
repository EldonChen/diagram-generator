import { createStore } from '@tanstack/react-store'

import type { Chart } from '#/domain/models/chart.ts'
import type { Layer } from '#/domain/models/layer.ts'
import type { Project } from '#/domain/models/project.ts'
import type { CustomFontMeta, GlobalStyle } from '#/domain/models/style.ts'
import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'
import {
  loadFontRecords,
  loadProject,
  loadUiPreferences,
  saveFontRecord,
  saveProject,
  saveUiPreferences,
} from '#/persistence/index.ts'
import { injectFontFace, injectProjectFonts, parseFontFile } from '#/style/index.ts'
import {
  clearAllChartHistories,
  clearChartHistory,
  hasChartRedo,
  hasChartUndo,
  popChartRedoSnapshot,
  popChartUndoSnapshot,
  pushChartRedoSnapshot,
  pushChartUndoSnapshot,
} from '#/store/chart-history.ts'

const SAVE_DEBOUNCE_MS = 300

export interface EditorState {
  project: Project
  activeChartId: string
}

export const initialEditorProject: Project = sampleProjectFixture
export const initialActiveChartId: string = sampleProjectFixture.charts[0]!.id
export const initialEditorChart: Chart = sampleProjectFixture.charts[0]!

export const editorStore = createStore<EditorState>({
  project: initialEditorProject,
  activeChartId: initialActiveChartId,
})

let saveTimeout: ReturnType<typeof setTimeout> | null = null

export function selectActiveChart(state: EditorState): Chart {
  const chart = state.project.charts.find((item) => item.id === state.activeChartId)
  if (chart) {
    return chart
  }
  return state.project.charts[0]!
}

export function getEditorChart(): Chart {
  return selectActiveChart(editorStore.state)
}

function persistProjectAndPreferences(): void {
  const { project } = editorStore.state
  void saveProject(project)
    .then(() => {
      saveUiPreferences({ lastProjectId: project.id })
    })
    .catch((error) => {
      console.error('Failed to save project', error)
    })
}

function scheduleSaveProject(): void {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }
  saveTimeout = setTimeout(() => {
    saveTimeout = null
    persistProjectAndPreferences()
  }, SAVE_DEBOUNCE_MS)
}

export function cancelScheduledSave(): void {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
    saveTimeout = null
  }
}

export async function flushScheduledSave(): Promise<void> {
  cancelScheduledSave()
  const { project } = editorStore.state
  await saveProject(project)
  saveUiPreferences({ lastProjectId: project.id })
}

function createProjectId(): string {
  return `project-${crypto.randomUUID().slice(0, 8)}`
}

export function createDefaultProject(): Project {
  const now = new Date().toISOString()
  const chart = createDefaultPyramidChart('Untitled Chart')
  return {
    id: createProjectId(),
    name: 'Untitled Project',
    charts: [chart],
    globalStyle: {
      palette: ['#2563eb', '#7c3aed', '#db2777', '#ea580c'],
      fontFamily: 'Inter, sans-serif',
    },
    createdAt: now,
    updatedAt: now,
  }
}

export async function hydrateEditorFromPersistence(): Promise<void> {
  cancelScheduledSave()

  const { lastProjectId } = loadUiPreferences()
  let project = lastProjectId ? await loadProject(lastProjectId) : null

  if (!project) {
    project = createDefaultProject()
    await saveProject(project)
    saveUiPreferences({ lastProjectId: project.id })
  }

  if (project.charts.length === 0) {
    const chart = createDefaultPyramidChart()
    project = touchProject({ ...project, charts: [chart] })
    await saveProject(project)
  }

  editorStore.setState({
    project,
    activeChartId: project.charts[0]!.id,
  })

  await injectProjectFonts(project.globalStyle?.fonts, loadFontRecords)
}

function touchProject(project: Project): Project {
  return { ...project, updatedAt: new Date().toISOString() }
}

function updateProject(updater: (project: Project) => Project): void {
  editorStore.setState((state) => ({
    ...state,
    project: touchProject(updater(state.project)),
  }))
  scheduleSaveProject()
}

let isApplyingChartHistory = false

function updateActiveChart(updater: (chart: Chart) => Chart): void {
  updateProject((project) => ({
    ...project,
    charts: project.charts.map((chart) =>
      chart.id === editorStore.state.activeChartId ? updater(chart) : chart,
    ),
  }))
}

function updateActiveChartWithHistory(updater: (chart: Chart) => Chart): void {
  if (isApplyingChartHistory) {
    updateActiveChart(updater)
    return
  }

  const { activeChartId } = editorStore.state
  const currentChart = selectActiveChart(editorStore.state)
  pushChartUndoSnapshot(activeChartId, structuredClone(currentChart))
  updateActiveChart(updater)
}

export function canUndoChart(): boolean {
  return hasChartUndo(editorStore.state.activeChartId)
}

export function canRedoChart(): boolean {
  return hasChartRedo(editorStore.state.activeChartId)
}

export function undoChart(): void {
  const { activeChartId } = editorStore.state
  const previous = popChartUndoSnapshot(activeChartId)
  if (!previous) {
    return
  }

  const currentChart = selectActiveChart(editorStore.state)
  pushChartRedoSnapshot(activeChartId, structuredClone(currentChart))

  isApplyingChartHistory = true
  try {
    updateActiveChart(() => structuredClone(previous))
  } finally {
    isApplyingChartHistory = false
  }
}

export function redoChart(): void {
  const { activeChartId } = editorStore.state
  const next = popChartRedoSnapshot(activeChartId)
  if (!next) {
    return
  }

  const currentChart = selectActiveChart(editorStore.state)
  pushChartUndoSnapshot(activeChartId, structuredClone(currentChart), {
    clearFuture: false,
  })

  isApplyingChartHistory = true
  try {
    updateActiveChart(() => structuredClone(next))
  } finally {
    isApplyingChartHistory = false
  }
}

export function setEditorChart(chart: Chart): void {
  updateProject((project) => {
    const hasChart = project.charts.some((item) => item.id === chart.id)
    return {
      ...project,
      charts: hasChart
        ? project.charts.map((item) => (item.id === chart.id ? chart : item))
        : [...project.charts, chart],
    }
  })
  editorStore.setState((state) => ({ ...state, activeChartId: chart.id }))
}

export function updateEditorChart(updater: (chart: Chart) => Chart): void {
  updateActiveChart(updater)
}

export function resetEditorStore(): void {
  cancelScheduledSave()
  clearAllChartHistories()
  editorStore.setState({
    project: structuredClone(initialEditorProject),
    activeChartId: initialActiveChartId,
  })
}

function createChartId(): string {
  return `chart-${crypto.randomUUID().slice(0, 8)}`
}

function createLayerId(): string {
  return `layer-${crypto.randomUUID().slice(0, 8)}`
}

export function createDefaultPyramidChart(name = 'Untitled Chart'): Chart {
  const now = new Date().toISOString()
  return {
    id: createChartId(),
    name,
    type: 'pyramid',
    createdAt: now,
    updatedAt: now,
    layers: [{ id: createLayerId(), label: 'Layer 1' }],
  }
}

export function createChart(name = 'Untitled Chart'): Chart {
  const chart = createDefaultPyramidChart(name)
  updateProject((project) => ({
    ...project,
    charts: [...project.charts, chart],
  }))
  editorStore.setState((state) => ({ ...state, activeChartId: chart.id }))
  return chart
}

export function switchChart(chartId: string): void {
  const exists = editorStore.state.project.charts.some((chart) => chart.id === chartId)
  if (!exists) {
    return
  }
  editorStore.setState((state) => ({ ...state, activeChartId: chartId }))
  scheduleSaveProject()
}

export function renameChart(chartId: string, name: string): void {
  updateProject((project) => ({
    ...project,
    charts: project.charts.map((chart) =>
      chart.id === chartId
        ? { ...chart, name, updatedAt: new Date().toISOString() }
        : chart,
    ),
  }))
}

export function canDeleteChart(): boolean {
  return editorStore.state.project.charts.length > 1
}

export function deleteChart(chartId: string): boolean {
  if (!canDeleteChart()) {
    return false
  }

  const { project, activeChartId } = editorStore.state
  const nextCharts = project.charts.filter((chart) => chart.id !== chartId)
  const nextActiveChartId =
    chartId === activeChartId ? nextCharts[0]!.id : activeChartId

  clearChartHistory(chartId)
  editorStore.setState({
    project: touchProject({ ...project, charts: nextCharts }),
    activeChartId: nextActiveChartId,
  })
  scheduleSaveProject()
  return true
}

export function getNestedValue(
  source: Record<string, unknown>,
  path: string,
): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (current == null || typeof current !== 'object') {
      return undefined
    }
    return (current as Record<string, unknown>)[key]
  }, source)
}

export function setNestedValue<T extends Record<string, unknown>>(
  source: T,
  path: string,
  value: unknown,
): T {
  const keys = path.split('.')
  if (keys.length === 1) {
    return { ...source, [keys[0]!]: value }
  }

  const [head, ...rest] = keys
  const current = source[head!]
  const next =
    current != null && typeof current === 'object'
      ? setNestedValue(current as Record<string, unknown>, rest.join('.'), value)
      : setNestedValue({}, rest.join('.'), value)

  return { ...source, [head!]: next }
}

export function setChartField(key: string, value: unknown): void {
  updateActiveChartWithHistory((chart) =>
    setNestedValue(chart as Record<string, unknown>, key, value) as Chart,
  )
}

export function updateLayer(layerId: string, patch: Partial<Layer>): void {
  updateActiveChartWithHistory((chart) => ({
    ...chart,
    layers: chart.layers.map((layer) =>
      layer.id === layerId ? { ...layer, ...patch } : layer,
    ),
  }))
}

export function setChartLayers(layers: Layer[]): void {
  updateActiveChartWithHistory((chart) => ({ ...chart, layers }))
}

export function setGlobalStyleField<K extends keyof GlobalStyle>(
  key: K,
  value: GlobalStyle[K],
): void {
  updateProject((project) => ({
    ...project,
    globalStyle: {
      ...project.globalStyle,
      [key]: value,
    },
  }))
}

export function updateGlobalPalette(index: number, color: string): void {
  const { project } = editorStore.state
  const palette = [...(project.globalStyle?.palette ?? [])]
  palette[index] = color
  setGlobalStyleField('palette', palette)
}

export function addGlobalPaletteColor(color = '#94a3b8'): void {
  const { project } = editorStore.state
  const palette = [...(project.globalStyle?.palette ?? []), color]
  setGlobalStyleField('palette', palette)
}

export async function uploadProjectFont(file: File): Promise<CustomFontMeta | null> {
  const parsed = parseFontFile(file)
  if (!parsed) {
    return null
  }

  const id = `font-${crypto.randomUUID().slice(0, 8)}`
  const data = await file.arrayBuffer()
  const meta: CustomFontMeta = {
    id,
    family: parsed.family,
    format: parsed.format,
  }

  await saveFontRecord({
    id,
    family: parsed.family,
    format: parsed.format,
    data,
  })
  injectFontFace({ id, family: parsed.family, format: parsed.format, data })

  const { project } = editorStore.state
  const fonts = [...(project.globalStyle?.fonts ?? []), meta]
  updateProject((current) => ({
    ...current,
    globalStyle: {
      ...current.globalStyle,
      fonts,
      fontFamily: parsed.family,
    },
  }))

  return meta
}
