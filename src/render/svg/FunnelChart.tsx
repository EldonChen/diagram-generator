import type { Chart } from '#/domain/models/chart.ts'
import { computeLayout } from '#/domain/geometry/index.ts'

import { ChartSvg } from './ChartSvg.tsx'

export interface FunnelChartProps {
  chart: Chart
  palette?: string[]
}

export function FunnelChart({ chart, palette }: FunnelChartProps) {
  const geometry = computeLayout(chart)

  return <ChartSvg chart={chart} geometry={geometry} palette={palette} />
}
