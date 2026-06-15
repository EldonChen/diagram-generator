import type { ComponentType } from 'react'

import type { Chart, ChartType } from '#/domain/models/chart.ts'
import { CycleChart } from '#/render/svg/CycleChart.tsx'
import { FunnelChart } from '#/render/svg/FunnelChart.tsx'
import { PyramidChart } from '#/render/svg/PyramidChart.tsx'

import {
  cycleControlPanelSchema,
  funnelControlPanelSchema,
  pyramidControlPanelSchema,
} from './control-panel-schemas.ts'
import type { ControlPanelSchema } from './types.ts'

export interface ChartTypeDefinition {
  type: ChartType
  component: ComponentType<{ chart: Chart; palette?: string[] }>
  controlPanelSchema: ControlPanelSchema
}

export const chartTypeRegistry: Record<ChartType, ChartTypeDefinition> = {
  pyramid: {
    type: 'pyramid',
    component: PyramidChart,
    controlPanelSchema: pyramidControlPanelSchema,
  },
  funnel: {
    type: 'funnel',
    component: FunnelChart,
    controlPanelSchema: funnelControlPanelSchema,
  },
  cycle: {
    type: 'cycle',
    component: CycleChart,
    controlPanelSchema: cycleControlPanelSchema,
  },
}

export function getChartTypeDefinition(type: ChartType): ChartTypeDefinition {
  return chartTypeRegistry[type]
}
