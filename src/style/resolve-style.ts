import type { Chart } from '#/domain/models/chart.ts'
import type { Project } from '#/domain/models/project.ts'
import type { ChartStyle } from '#/domain/models/style.ts'

export function resolveChartStyle(project: Project, chart: Chart): ChartStyle {
  return {
    fontFamily: chart.style?.fontFamily ?? project.globalStyle?.fontFamily,
    palette: chart.style?.palette ?? project.globalStyle?.palette,
  }
}
