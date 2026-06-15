import { describe, expect, it } from 'vitest'

import type { Chart, Layer } from '../models/index.ts'
import { computeLayout } from './index.ts'

const SVG_PATH_RE = /^[Mm][\d\s.,A-Za-z+-]+[Zz]\s*$/

function makeLayer(index: number): Layer {
  return {
    id: `layer-${index}`,
    label: `Layer ${index}`,
    color: `#${(index * 111111).toString(16).padStart(6, '0').slice(0, 6)}`,
  }
}

function makeChart(type: Chart['type'], layerCount: number): Chart {
  return {
    id: `chart-${type}-${layerCount}`,
    name: `${type} ${layerCount}`,
    type,
    layers: Array.from({ length: layerCount }, (_, index) => makeLayer(index)),
  }
}

function expectValidGeometry(geometry: ReturnType<typeof computeLayout>) {
  expect(geometry.segments).toHaveLength(geometry.segments.length)
  expect(geometry.segments.length).toBeGreaterThan(0)

  for (const segment of geometry.segments) {
    expect(segment.layerId).toBeTruthy()
    expect(segment.path.trim().length).toBeGreaterThan(0)
    expect(segment.path).toMatch(SVG_PATH_RE)
    expect(segment.centroid).toHaveLength(2)
    expect(Number.isFinite(segment.centroid[0])).toBe(true)
    expect(Number.isFinite(segment.centroid[1])).toBe(true)
  }
}

describe('computeLayout', () => {
  it('produces valid SVG paths for 4- and 8-segment cycles', () => {
    for (const segmentCount of [4, 8]) {
      const geometry = computeLayout(makeChart('cycle', segmentCount))

      expect(geometry.segments).toHaveLength(segmentCount)
      expect(geometry.transform).toMatch(/^translate\(/)
      expectValidGeometry(geometry)
    }
  })

  it('produces valid SVG paths for 3- and 5-layer pyramids', () => {
    for (const layerCount of [3, 5]) {
      const geometry = computeLayout(makeChart('pyramid', layerCount))

      expect(geometry.segments).toHaveLength(layerCount)
      expect(geometry.transform).toBeUndefined()
      expectValidGeometry(geometry)
    }
  })

  it('produces valid SVG paths for 3- and 5-layer funnels', () => {
    for (const layerCount of [3, 5]) {
      const geometry = computeLayout(makeChart('funnel', layerCount))

      expect(geometry.segments).toHaveLength(layerCount)
      expect(geometry.transform).toBeUndefined()
      expectValidGeometry(geometry)
    }
  })

  it('maps segment ids to chart layer ids', () => {
    const chart = makeChart('cycle', 4)
    const geometry = computeLayout(chart)

    expect(geometry.segments.map((segment) => segment.layerId)).toEqual(
      chart.layers.map((layer) => layer.id),
    )
  })
})
