import { Group } from '@visx/group'

import type { Chart } from '#/domain/models/chart.ts'
import type { Geometry } from '#/domain/geometry/types.ts'

const DEFAULT_FILL = '#94a3b8'

export interface ChartSvgProps {
  chart: Chart
  geometry: Geometry
  palette?: string[]
}

export function ChartSvg({ chart, geometry, palette: paletteOverride }: ChartSvgProps) {
  const layerById = new Map(chart.layers.map((layer) => [layer.id, layer]))
  const palette = paletteOverride ?? chart.style?.palette

  return (
    <svg
      width={geometry.width}
      height={geometry.height}
      role="img"
      aria-label={chart.name}
    >
      <Group transform={geometry.transform}>
        {geometry.segments.map((segment, index) => {
          const layer = layerById.get(segment.layerId)
          const fill =
            layer?.color ?? palette?.[index % (palette.length || 1)] ?? DEFAULT_FILL

          return (
            <path
              key={segment.layerId}
              d={segment.path}
              fill={fill}
              stroke="#ffffff"
              strokeWidth={1}
            />
          )
        })}
      </Group>
    </svg>
  )
}
