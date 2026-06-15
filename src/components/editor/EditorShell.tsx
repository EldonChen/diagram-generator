import { useState, type CSSProperties } from 'react'
import { useStore } from '@tanstack/react-store'

import { Button } from '#/components/ui/button.tsx'
import { exportPng, exportSvg } from '#/export/index.ts'
import { loadUiPreferences, saveUiPreferences } from '#/persistence/index.ts'
import { editorStore, selectActiveChart } from '#/store/editor-store.ts'

import { ChartList } from './ChartList.tsx'
import { ChartPreview } from './ChartPreview.tsx'
import { ControlPanel } from './ControlPanel.tsx'
import { GlobalStylePanel } from './GlobalStylePanel.tsx'
import { useEditorUndoRedoShortcuts } from '#/hooks/use-editor-undo-redo-shortcuts.tsx'

function sanitizeFilename(name: string): string {
  const sanitized = name
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')

  return sanitized.length > 0 ? sanitized : 'chart'
}

function getExportTarget(): HTMLElement | null {
  return document.querySelector('[data-export-target]')
}

export const DEFAULT_PANEL_WIDTH = 320

export function setEditorPanelWidth(width: number): void {
  saveUiPreferences({ panelWidth: width })
}

export function EditorShell() {
  const chart = useStore(editorStore, selectActiveChart)
  const [panelWidth] = useState(
    () => loadUiPreferences().panelWidth ?? DEFAULT_PANEL_WIDTH,
  )

  useEditorUndoRedoShortcuts()

  function handleExportSvg(): void {
    const target = getExportTarget()
    if (!target) {
      return
    }

    exportSvg(target, `${sanitizeFilename(chart.name)}.svg`)
  }

  async function handleExportPng(): Promise<void> {
    const target = getExportTarget()
    if (!target) {
      return
    }

    await exportPng(target, `${sanitizeFilename(chart.name)}.png`)
  }

  return (
    <div className="flex h-svh min-h-0 flex-col bg-background">
      <header className="flex shrink-0 flex-col gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="shrink-0">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Diagram Generator
            </p>
            <h1 className="text-lg font-semibold">Editor</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleExportSvg}>
              Export SVG
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleExportPng()}
            >
              Export PNG
            </Button>
          </div>
        </div>
        <ChartList />
      </header>

      <div
        className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_var(--editor-panel-width)]"
        data-panel-width={panelWidth}
        style={{ '--editor-panel-width': `${panelWidth}px` } as CSSProperties}
      >
        <section
          aria-label="Diagram preview"
          className="min-h-0 border-b border-border bg-card lg:border-r lg:border-b-0"
        >
          <ChartPreview />
        </section>

        <aside
          aria-label="Editor controls"
          className="min-h-0 overflow-y-auto bg-card"
        >
          <div className="flex flex-col gap-6 p-4">
            <GlobalStylePanel />
            <ControlPanel />
          </div>
        </aside>
      </div>
    </div>
  )
}
