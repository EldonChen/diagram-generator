import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import { CYCLE_SEGMENT_LIMIT } from './constants.ts'
import { getEditorChart, resetEditorStore, setEditorChart } from '#/store/editor-store.ts'

function makeCycleLayers(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `layer-${index}`,
    label: `Segment ${index + 1}`,
  }))
}

describe('cycle segment limit', () => {
  beforeEach(() => {
    resetEditorStore()
    setEditorChart({
      id: 'chart-cycle',
      name: 'Feedback Loop',
      type: 'cycle',
      layers: makeCycleLayers(CYCLE_SEGMENT_LIMIT),
    })
  })

  it('blocks adding a 13th segment and shows a limit message', () => {
    render(<EditorShell />)

    expect(screen.getAllByLabelText(/Segments \d+ label/)).toHaveLength(
      CYCLE_SEGMENT_LIMIT,
    )
    expect(
      screen.getByRole('alert', {
        name: '',
      }).textContent,
    ).toContain(String(CYCLE_SEGMENT_LIMIT))

    const addButton = screen.getByRole('button', { name: 'Add Segment' })
    expect(addButton.hasAttribute('disabled')).toBe(true)

    fireEvent.click(addButton)

    expect(getEditorChart().layers).toHaveLength(CYCLE_SEGMENT_LIMIT)
  })

  it('allows adding segments below the cycle limit', () => {
    setEditorChart({
      id: 'chart-cycle',
      name: 'Feedback Loop',
      type: 'cycle',
      layers: makeCycleLayers(CYCLE_SEGMENT_LIMIT - 1),
    })

    render(<EditorShell />)

    expect(screen.queryByRole('alert')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Add Segment' }))

    expect(getEditorChart().layers).toHaveLength(CYCLE_SEGMENT_LIMIT)
    expect(screen.getByRole('alert').textContent).toContain(String(CYCLE_SEGMENT_LIMIT))
  })

  it('does not apply the cycle limit to funnel charts', () => {
    setEditorChart({
      id: 'chart-funnel',
      name: 'Conversion Funnel',
      type: 'funnel',
      layers: Array.from({ length: CYCLE_SEGMENT_LIMIT }, (_, index) => ({
        id: `layer-${index}`,
        label: `Stage ${index + 1}`,
        value: 1,
      })),
    })

    render(<EditorShell />)

    const addButton = screen.getByRole('button', { name: 'Add Stage' })
    expect(addButton.hasAttribute('disabled')).toBe(false)

    fireEvent.click(addButton)

    expect(getEditorChart().layers).toHaveLength(CYCLE_SEGMENT_LIMIT + 1)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
