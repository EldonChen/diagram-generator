import { Group } from '@visx/group'
import { useStore } from '@tanstack/react-store'

import { computeLayout } from '#/domain/geometry/index.ts'
import { getChartTypeDefinition } from '#/charts/chart-type-registry.tsx'
import { resolveChartStyle } from '#/style/resolve-style.ts'
import { editorStore, selectActiveChart } from '#/store/editor-store.ts'

export function ChartPreview() {
  const chart = useStore(editorStore, selectActiveChart)
  const project = useStore(editorStore, (state) => state.project)
  const { component: ChartComponent } = getChartTypeDefinition(chart.type)
  const geometry = computeLayout(chart)
  const layerById = new Map(chart.layers.map((layer) => [layer.id, layer]))
  const resolvedStyle = resolveChartStyle(project, chart)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-border px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Preview
        </p>
        <h2 className="text-sm font-medium">{chart.name}</h2>
      </header>

      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-6"
        data-testid="chart-preview"
      >
        <div className="relative" data-export-target>
          <ChartComponent chart={chart} palette={resolvedStyle.palette} />
          <svg
            width={geometry.width}
            height={geometry.height}
            className="pointer-events-none absolute inset-0"
            aria-hidden
          >
            <Group transform={geometry.transform}>
              {geometry.segments.map((segment) => {
                const layer = layerById.get(segment.layerId)
                if (!layer) {
                  return null
                }

                return (
                  <text
                    key={segment.layerId}
                    x={segment.centroid[0]}
                    y={segment.centroid[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#0f172a"
                    fontSize={12}
                    fontFamily={resolvedStyle.fontFamily}
                    data-layer-label={layer.label}
                  >
                    {layer.label}
                  </text>
                )
              })}
            </Group>
          </svg>
        </div>
      </div>
    </div>
  )
}
