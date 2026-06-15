import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { EditorShell } from '#/components/editor/EditorShell.tsx'
import { CHART_HISTORY_MAX_DEPTH } from '#/store/chart-history.ts'
import {
  cancelScheduledSave,
  createChart,
  editorStore,
  getEditorChart,
  initialEditorChart,
  redoChart,
  resetEditorStore,
  setChartField,
  switchChart,
  undoChart,
  updateLayer,
} from '#/store/editor-store.ts'

describe('undo-redo', () => {
  beforeEach(() => {
    resetEditorStore()
    cancelScheduledSave()
  })

  it('undoes and redoes chart field edits', () => {
    setChartField('name', 'Step 1')
    setChartField('name', 'Step 2')

    undoChart()
    expect(getEditorChart().name).toBe('Step 1')

    redoChart()
    expect(getEditorChart().name).toBe('Step 2')
  })

  it('undoes and redoes layer label edits', () => {
    const layerId = initialEditorChart.layers[0]!.id

    updateLayer(layerId, { label: 'Edited once' })
    updateLayer(layerId, { label: 'Edited twice' })

    undoChart()
    expect(getEditorChart().layers[0]?.label).toBe('Edited once')

    redoChart()
    expect(getEditorChart().layers[0]?.label).toBe('Edited twice')
  })

  it('keeps at most 20 undo steps per chart', () => {
    for (let index = 1; index <= CHART_HISTORY_MAX_DEPTH + 1; index += 1) {
      setChartField('name', `Name ${index}`)
    }

    expect(getEditorChart().name).toBe(`Name ${CHART_HISTORY_MAX_DEPTH + 1}`)

    for (let step = 0; step < CHART_HISTORY_MAX_DEPTH; step += 1) {
      undoChart()
    }

    expect(getEditorChart().name).toBe('Name 1')
  })

  it('preserves independent undo stacks per chart when switching', () => {
    const firstChartId = editorStore.state.activeChartId

    setChartField('name', 'First chart edited')
    const secondChart = createChart('Second chart')
    setChartField('name', 'Second chart edited')

    undoChart()
    expect(getEditorChart().name).toBe('Second chart')

    switchChart(firstChartId)
    undoChart()
    expect(getEditorChart().name).toBe(initialEditorChart.name)
  })

  it('does nothing when undo or redo stacks are empty', () => {
    const before = structuredClone(getEditorChart())

    undoChart()
    redoChart()

    expect(getEditorChart()).toEqual(before)
  })

  it('does not record chart switches in undo history', () => {
    const secondChart = createChart('Other chart')
    const originalName = getEditorChart().name

    switchChart(secondChart.id)
    undoChart()

    expect(editorStore.state.activeChartId).toBe(secondChart.id)
    expect(getEditorChart().name).toBe(originalName)
  })

  it('supports multiple redo steps after multiple undos', () => {
    setChartField('name', 'A')
    setChartField('name', 'B')
    setChartField('name', 'C')

    undoChart()
    undoChart()
    expect(getEditorChart().name).toBe('A')

    redoChart()
    expect(getEditorChart().name).toBe('B')

    redoChart()
    expect(getEditorChart().name).toBe('C')
  })

  it('triggers undo and redo from Ctrl+Z and Ctrl+Shift+Z in the editor', async () => {
    render(<EditorShell />)

    const titleInput = screen.getByLabelText('Title')
    fireEvent.change(titleInput, { target: { value: 'Keyboard title' } })

    await waitFor(() => {
      expect(getEditorChart().name).toBe('Keyboard title')
    })

    fireEvent.keyDown(window, { key: 'z', ctrlKey: true })
    await waitFor(() => {
      expect(getEditorChart().name).toBe(initialEditorChart.name)
    })

    fireEvent.keyDown(window, { key: 'Z', ctrlKey: true, shiftKey: true })
    await waitFor(() => {
      expect(getEditorChart().name).toBe('Keyboard title')
    })
  })
})
