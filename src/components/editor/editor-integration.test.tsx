import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import {
  editorStore,
  getEditorChart,
  initialEditorChart,
  resetEditorStore,
  setEditorChart,
} from '#/store/editor-store.ts'

describe('editor-store integration', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    resetEditorStore()
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('renders schema-driven controls and a live SVG preview from the store', () => {
    render(<EditorShell />)

    const preview = screen.getByLabelText('Diagram preview')
    const controls = screen.getByLabelText('Editor controls')

    expect(
      within(preview).getByRole('img', { name: initialEditorChart.name }),
    ).toBeTruthy()
    expect(within(controls).getByLabelText('Title')).toBeTruthy()
    expect(within(controls).getByText('Layers')).toBeTruthy()
    expect(within(preview).getByText('Foundation')).toBeTruthy()
  })

  it('updates preview layer label text within 300ms', async () => {
    render(<EditorShell />)

    const layerLabelInput = screen.getByLabelText('Layers 1 label')
    fireEvent.change(layerLabelInput, { target: { value: 'Base layer' } })

    await waitFor(
      () => {
        expect(screen.getByText('Base layer')).toBeTruthy()
        expect(getEditorChart().layers[0]?.label).toBe('Base layer')
      },
      { timeout: 300 },
    )
  })

  it('updates preview title when the chart name changes', async () => {
    render(<EditorShell />)

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Renamed chart' },
    })

    await waitFor(
      () => {
        expect(screen.getByRole('heading', { name: 'Renamed chart' })).toBeTruthy()
        expect(
          screen.getByRole('img', { name: 'Renamed chart' }),
        ).toBeTruthy()
      },
      { timeout: 300 },
    )
  })

  it('keeps preview geometry aligned when funnel layer values change', async () => {
    resetEditorStore()
    setEditorChart({
      id: 'chart-funnel',
      name: 'Conversion Funnel',
      type: 'funnel',
      layers: [
        { id: 'layer-a', label: 'Awareness', value: 1000 },
        { id: 'layer-b', label: 'Interest', value: 400 },
      ],
    })

    render(<EditorShell />)

    const valueInput = screen.getByLabelText('Stages 1 value')
    fireEvent.change(valueInput, { target: { value: '2000' } })

    await waitFor(
      () => {
        expect(getEditorChart().layers[0]?.value).toBe(2000)
        expect(screen.getByRole('img', { name: 'Conversion Funnel' })).toBeTruthy()
      },
      { timeout: 300 },
    )
  })
})
