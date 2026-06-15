import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { EditorShell } from './EditorShell.tsx'
import { initialEditorChart, resetEditorStore } from '#/store/editor-store.ts'

const exportSvgMock = vi.fn()
const exportPngMock = vi.fn()

vi.mock('#/export/index.ts', () => ({
  exportSvg: (...args: unknown[]) => exportSvgMock(...args),
  exportPng: (...args: unknown[]) => exportPngMock(...args),
}))

describe('EditorShell', () => {
  beforeEach(() => {
    resetEditorStore()
    exportSvgMock.mockReset()
    exportPngMock.mockReset()
    exportPngMock.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the editor header and dual-column layout regions', () => {
    render(<EditorShell />)

    expect(screen.getByRole('heading', { name: 'Editor' })).toBeTruthy()
    expect(screen.getByLabelText('Diagram preview')).toBeTruthy()
    expect(screen.getByLabelText('Editor controls')).toBeTruthy()
  })

  it('mounts store-driven preview and control panel', () => {
    render(<EditorShell />)

    const preview = screen.getByLabelText('Diagram preview')
    const controls = screen.getByLabelText('Editor controls')

    expect(
      within(preview).getByRole('img', { name: initialEditorChart.name }),
    ).toBeTruthy()
    expect(within(preview).getByText('Foundation')).toBeTruthy()
    expect(within(controls).getByLabelText('Title')).toBeTruthy()
    expect(within(controls).getByText('pyramid chart')).toBeTruthy()
  })

  it('shows export buttons that download the current preview', () => {
    render(<EditorShell />)

    fireEvent.click(screen.getByRole('button', { name: 'Export SVG' }))
    fireEvent.click(screen.getByRole('button', { name: 'Export PNG' }))

    const target = document.querySelector('[data-export-target]')
    expect(target).toBeTruthy()
    expect(exportSvgMock).toHaveBeenCalledWith(target, 'Priority-Pyramid.svg')
    expect(exportPngMock).toHaveBeenCalledWith(target, 'Priority-Pyramid.png')
  })
})
