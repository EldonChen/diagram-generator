import type { Chart } from '../models/chart.ts'
import { computeCycleLayout } from './cycle.ts'
import { computeTrapezoidStack } from './trapezoid-stack.ts'
import type { Geometry, Size } from './types.ts'

export type { Geometry, GeometrySegment, Size } from './types.ts'

export const DEFAULT_LAYOUT_SIZE: Size = { width: 400, height: 400 }

export function computeLayout(
  chart: Chart,
  size: Size = DEFAULT_LAYOUT_SIZE,
): Geometry {
  switch (chart.type) {
    case 'cycle':
      return computeCycleLayout(chart.layers, size)
    case 'pyramid':
      return {
        width: size.width,
        height: size.height,
        segments: computeTrapezoidStack(chart.layers, size, 'pyramid'),
      }
    case 'funnel':
      return {
        width: size.width,
        height: size.height,
        segments: computeTrapezoidStack(chart.layers, size, 'funnel'),
      }
  }
}
