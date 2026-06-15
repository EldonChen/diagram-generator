import { describe, expect, it, beforeEach } from 'vitest'

import {
  cancelScheduledSave,
  editorStore,
  getEditorChart,
  getNestedValue,
  initialEditorChart,
  resetEditorStore,
  selectActiveChart,
  setChartField,
  setNestedValue,
  updateLayer,
} from '#/store/editor-store.ts'

describe('editor-store', () => {
  beforeEach(() => {
    resetEditorStore()
    cancelScheduledSave()
  })

  it('initializes from the pyramid mock fixture', () => {
    expect(selectActiveChart(editorStore.state)).toEqual(initialEditorChart)
    expect(getEditorChart().type).toBe('pyramid')
  })

  it('updates nested chart fields', () => {
    setChartField('name', 'Updated pyramid')

    expect(getEditorChart().name).toBe('Updated pyramid')
  })

  it('updates a layer label immutably', () => {
    const layerId = initialEditorChart.layers[0]!.id

    updateLayer(layerId, { label: 'New foundation' })

    expect(getEditorChart().layers[0]?.label).toBe('New foundation')
    expect(initialEditorChart.layers[0]?.label).toBe('Foundation')
  })

  it('reads and writes nested style paths', () => {
    const chart = { style: { fontFamily: 'Inter' } }

    expect(getNestedValue(chart, 'style.fontFamily')).toBe('Inter')

    const next = setNestedValue(chart, 'style.palette', ['#111111', '#222222'])
    expect(next.style).toEqual({
      fontFamily: 'Inter',
      palette: ['#111111', '#222222'],
    })
  })

  it('resets to the mock initial chart', () => {
    setChartField('name', 'Temporary title')
    resetEditorStore()

    expect(selectActiveChart(editorStore.state)).toEqual(initialEditorChart)
  })
})
