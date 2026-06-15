import type { Chart } from '#/domain/models/chart.ts'
import { computeLayout } from '#/domain/geometry/index.ts'

import { ChartSvg } from './ChartSvg.tsx'

export interface PyramidChartProps {
  chart: Chart
  palette?: string[]
}

export function PyramidChart({ chart, palette }: PyramidChartProps) {
  const geometry = computeLayout(chart)

  return <ChartSvg chart={chart} geometry={geometry} palette={palette} />
}
