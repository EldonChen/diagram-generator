import type { Chart } from '#/domain/models/chart.ts'

export const CHART_HISTORY_MAX_DEPTH = 20

interface ChartHistoryStacks {
  past: Chart[]
  future: Chart[]
}

const histories = new Map<string, ChartHistoryStacks>()

function getStacks(chartId: string): ChartHistoryStacks {
  let stacks = histories.get(chartId)
  if (!stacks) {
    stacks = { past: [], future: [] }
    histories.set(chartId, stacks)
  }
  return stacks
}

export function pushChartUndoSnapshot(
  chartId: string,
  snapshot: Chart,
  options?: { clearFuture?: boolean },
): void {
  const stacks = getStacks(chartId)
  stacks.past.push(snapshot)
  if (stacks.past.length > CHART_HISTORY_MAX_DEPTH) {
    stacks.past.shift()
  }
  if (options?.clearFuture !== false) {
    stacks.future = []
  }
}

export function popChartUndoSnapshot(chartId: string): Chart | undefined {
  const stacks = getStacks(chartId)
  return stacks.past.pop()
}

export function pushChartRedoSnapshot(chartId: string, snapshot: Chart): void {
  getStacks(chartId).future.push(snapshot)
}

export function popChartRedoSnapshot(chartId: string): Chart | undefined {
  const stacks = getStacks(chartId)
  return stacks.future.pop()
}

export function clearChartHistory(chartId: string): void {
  histories.delete(chartId)
}

export function clearAllChartHistories(): void {
  histories.clear()
}

export function getChartPastDepth(chartId: string): number {
  return getStacks(chartId).past.length
}

export function getChartFutureDepth(chartId: string): number {
  return getStacks(chartId).future.length
}

export function hasChartUndo(chartId: string): boolean {
  return getStacks(chartId).past.length > 0
}

export function hasChartRedo(chartId: string): boolean {
  return getStacks(chartId).future.length > 0
}
