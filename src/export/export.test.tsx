import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as htmlToImage from 'html-to-image'

import { exportPng, exportSvg, serializeExportTarget } from '#/export/index.ts'
import { resetEditorStore } from '#/store/editor-store.ts'

import { ChartPreview } from '#/components/editor/ChartPreview.tsx'

vi.mock('html-to-image', () => ({
  toPng: vi.fn(),
}))

describe('export-charts', () => {
  let clickSpy: ReturnType<typeof vi.spyOn>
  let createObjectURLSpy: ReturnType<typeof vi.spyOn>
  let revokeObjectURLSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    resetEditorStore()
    clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock')
    revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.mocked(htmlToImage.toPng).mockResolvedValue('data:image/png;base64,abc')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  function renderExportTarget(): HTMLElement {
    const { container } = render(<ChartPreview />)
    const target = container.querySelector('[data-export-target]')

    expect(target).toBeTruthy()
    return target as HTMLElement
  }

  it('serializes chart and label SVGs into one standalone SVG document', () => {
    const target = renderExportTarget()
    const svgString = serializeExportTarget(target)

    expect(svgString).toContain('<svg')
    expect(svgString).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(svgString).toContain('<path')
    expect(svgString).toContain('Foundation')
  })

  it('exportSvg triggers an SVG blob download', async () => {
    const target = renderExportTarget()

    exportSvg(target, 'sample-pyramid.svg')

    expect(createObjectURLSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock')

    const blob = createObjectURLSpy.mock.calls[0]![0] as Blob
    expect(blob.type).toBe('image/svg+xml;charset=utf-8')

    const svgString = await blob.text()
    expect(svgString).toContain('<svg')
    expect(svgString).toContain('Foundation')
  })

  it('exportPng awaits fonts.ready and triggers a PNG download', async () => {
    const target = renderExportTarget()
    const fontsReady = Promise.resolve()
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: fontsReady },
    })

    await exportPng(target, 'sample-pyramid.png')

    expect(htmlToImage.toPng).toHaveBeenCalledWith(target, { cacheBust: true })
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(createObjectURLSpy).not.toHaveBeenCalled()
  })
})
