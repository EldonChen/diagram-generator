import 'fake-indexeddb/auto'

import { deleteDB } from 'idb'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'
import {
  cancelScheduledSave,
  createChart,
  deleteChart,
  editorStore,
  flushScheduledSave,
  getEditorChart,
  initialActiveChartId,
  initialEditorChart,
  resetEditorStore,
  selectActiveChart,
  switchChart,
} from '#/store/editor-store.ts'
import { closePersistenceDb, DB_NAME, loadProject } from '#/persistence'

async function resetPersistenceState(): Promise<void> {
  await closePersistenceDb()
  await deleteDB(DB_NAME)
}

describe('chart-list-ux', () => {
  beforeEach(async () => {
    resetEditorStore()
    await resetPersistenceState()
  })

  afterEach(async () => {
    cancelScheduledSave()
    await resetPersistenceState()
  })

  it('renders the chart list with fixture charts', () => {
    render(<EditorShell />)

    expect(screen.getByRole('navigation', { name: 'Chart list' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Switch to Priority Pyramid' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Switch to Conversion Funnel' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Switch to Feedback Loop' })).toBeTruthy()
  })

  it('creates a pyramid chart with minimal layers and selects it', async () => {
    render(<EditorShell />)

    fireEvent.click(screen.getByRole('button', { name: 'New chart' }))

    await waitFor(() => {
      const chart = getEditorChart()
      expect(chart.type).toBe('pyramid')
      expect(chart.layers).toHaveLength(1)
      expect(chart.layers[0]?.label).toBe('Layer 1')
      expect(editorStore.state.activeChartId).toBe(chart.id)
    })

    expect(screen.getByRole('heading', { name: 'Untitled Chart' })).toBeTruthy()
    expect(within(screen.getByLabelText('Editor controls')).getByText('pyramid chart')).toBeTruthy()
  })

  it('keeps preview and controls isolated when switching between two charts', async () => {
    resetEditorStore()
    editorStore.setState({
      project: {
        ...sampleProjectFixture,
        charts: [sampleProjectFixture.charts[0]!, sampleProjectFixture.charts[1]!],
      },
      activeChartId: sampleProjectFixture.charts[0]!.id,
    })

    render(<EditorShell />)

    const controls = screen.getByLabelText('Editor controls')
    const preview = screen.getByLabelText('Diagram preview')

    expect(within(preview).getByText('Foundation')).toBeTruthy()
    expect(within(controls).getByLabelText('Title')).toHaveProperty('value', 'Priority Pyramid')

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Conversion Funnel' }))

    await waitFor(() => {
      expect(getEditorChart().type).toBe('funnel')
      expect(within(controls).getByLabelText('Title')).toHaveProperty('value', 'Conversion Funnel')
      expect(within(preview).getByText('Awareness')).toBeTruthy()
      expect(within(controls).getByText('funnel chart')).toBeTruthy()
    })

    fireEvent.change(within(controls).getByLabelText('Stages 1 label'), {
      target: { value: 'Top of funnel' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Priority Pyramid' }))

    await waitFor(() => {
      expect(within(controls).getByLabelText('Title')).toHaveProperty('value', 'Priority Pyramid')
      expect(within(preview).getByText('Foundation')).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Conversion Funnel' }))

    await waitFor(() => {
      expect(
        editorStore.state.project.charts.find((chart) => chart.id === 'chart-funnel')?.layers[0]
          ?.label,
      ).toBe('Top of funnel')
    })
  })

  it('renames a chart from the list', async () => {
    render(<EditorShell />)

    fireEvent.click(screen.getByRole('button', { name: 'Rename Priority Pyramid' }))

    const renameInput = screen.getByRole('textbox', { name: 'Rename Priority Pyramid' })
    fireEvent.change(renameInput, { target: { value: 'Goals Pyramid' } })
    fireEvent.blur(renameInput)

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Switch to Goals Pyramid' }),
      ).toBeTruthy()
      expect(
        editorStore.state.project.charts.find((chart) => chart.id === initialActiveChartId)?.name,
      ).toBe('Goals Pyramid')
    })
  })

  it('blocks deleting the last remaining chart', () => {
    resetEditorStore()
    editorStore.setState({
      project: {
        ...sampleProjectFixture,
        charts: [sampleProjectFixture.charts[0]!],
      },
      activeChartId: sampleProjectFixture.charts[0]!.id,
    })

    render(<EditorShell />)

    expect(screen.getByRole('button', { name: 'Delete Priority Pyramid' }).hasAttribute('disabled')).toBe(true)
    expect(deleteChart(initialActiveChartId)).toBe(false)
    expect(editorStore.state.project.charts).toHaveLength(1)
  })

  it('deletes a chart when more than one exists', async () => {
    resetEditorStore()
    editorStore.setState({
      project: {
        ...sampleProjectFixture,
        charts: [sampleProjectFixture.charts[0]!, sampleProjectFixture.charts[1]!],
      },
      activeChartId: sampleProjectFixture.charts[1]!.id,
    })

    render(<EditorShell />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete Conversion Funnel' }))

    await waitFor(() => {
      expect(editorStore.state.project.charts).toHaveLength(1)
      expect(editorStore.state.activeChartId).toBe(sampleProjectFixture.charts[0]!.id)
      expect(screen.queryByRole('button', { name: 'Switch to Conversion Funnel' })).toBeNull()
    })
  })

  it('debounces saveProject after chart CRUD and switch', async () => {
    resetEditorStore()
    editorStore.setState({
      project: {
        ...sampleProjectFixture,
        charts: [sampleProjectFixture.charts[0]!, sampleProjectFixture.charts[1]!],
      },
      activeChartId: sampleProjectFixture.charts[0]!.id,
    })

    const newChart = createChart('Saved chart')
    switchChart(sampleProjectFixture.charts[1]!.id)

    await flushScheduledSave()

    const loaded = await loadProject(sampleProjectFixture.id)
    expect(loaded?.charts.some((chart) => chart.id === newChart.id)).toBe(true)
    expect(loaded?.charts).toHaveLength(3)
  })
})

describe('editor-store project shape', () => {
  beforeEach(() => {
    resetEditorStore()
    cancelScheduledSave()
  })

  it('selects the initial active chart from the fixture project', () => {
    expect(selectActiveChart(editorStore.state)).toEqual(initialEditorChart)
    expect(editorStore.state.activeChartId).toBe(initialActiveChartId)
  })

  it('persists chart edits on the active chart inside the project', () => {
    switchChart('chart-funnel')
    const funnel = getEditorChart()
    expect(funnel.name).toBe('Conversion Funnel')

    resetEditorStore()
    expect(getEditorChart().name).toBe(initialEditorChart.name)
  })
})
