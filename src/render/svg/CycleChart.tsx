import type { Chart } from '#/domain/models/chart.ts'
import { computeLayout } from '#/domain/geometry/index.ts'

import { ChartSvg } from './ChartSvg.tsx'

export interface CycleChartProps {
  chart: Chart
  palette?: string[]
}

export function CycleChart({ chart, palette }: CycleChartProps) {
  const geometry = computeLayout(chart)

  return <ChartSvg chart={chart} geometry={geometry} palette={palette} />
}
