import { useState } from 'react'
import { useStore } from '@tanstack/react-store'

import { Button } from '#/components/ui/button.tsx'
import { Input } from '#/components/ui/input.tsx'
import {
  canDeleteChart,
  createChart,
  deleteChart,
  editorStore,
  renameChart,
  switchChart,
} from '#/store/editor-store.ts'

export function ChartList() {
  const project = useStore(editorStore, (state) => state.project)
  const activeChartId = useStore(editorStore, (state) => state.activeChartId)
  const [renamingChartId, setRenamingChartId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const deleteDisabled = !canDeleteChart()

  function startRename(chartId: string, currentName: string) {
    setRenamingChartId(chartId)
    setRenameValue(currentName)
  }

  function commitRename(chartId: string) {
    const trimmed = renameValue.trim()
    if (trimmed) {
      renameChart(chartId, trimmed)
    }
    setRenamingChartId(null)
    setRenameValue('')
  }

  return (
    <nav aria-label="Chart list" className="flex min-w-0 flex-1 items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        {project.charts.map((chart) => {
          const isActive = chart.id === activeChartId
          const isRenaming = renamingChartId === chart.id

          if (isRenaming) {
            return (
              <Input
                key={chart.id}
                aria-label={`Rename ${chart.name}`}
                className="h-8 w-40 shrink-0"
                value={renameValue}
                autoFocus
                onChange={(event) => setRenameValue(event.target.value)}
                onBlur={() => commitRename(chart.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    commitRename(chart.id)
                  }
                  if (event.key === 'Escape') {
                    setRenamingChartId(null)
                    setRenameValue('')
                  }
                }}
              />
            )
          }

          return (
            <div key={chart.id} className="flex shrink-0 items-center gap-0.5">
              <Button
                type="button"
                size="sm"
                variant={isActive ? 'secondary' : 'ghost'}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`Switch to ${chart.name}`}
                onClick={() => switchChart(chart.id)}
                onDoubleClick={() => startRename(chart.id, chart.name)}
              >
                {chart.name}
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={`Rename ${chart.name}`}
                onClick={() => startRename(chart.id, chart.name)}
              >
                ✎
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={`Delete ${chart.name}`}
                disabled={deleteDisabled}
                onClick={() => deleteChart(chart.id)}
              >
                ×
              </Button>
            </div>
          )
        })}
      </div>

      <Button
        type="button"
        size="sm"
        variant="outline"
        aria-label="New chart"
        className="shrink-0"
        onClick={() => createChart()}
      >
        + New
      </Button>
    </nav>
  )
}
