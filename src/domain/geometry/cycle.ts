import { arc, pie, type PieArcDatum } from 'd3-shape'

import type { Layer } from '../models/layer.ts'
import type { Geometry, Size } from './types.ts'

const PADDING = 8
const INNER_RADIUS_RATIO = 0.55
const PAD_ANGLE = 0.02

export function computeCycleLayout(layers: Layer[], size: Size): Geometry {
  const { width, height } = size
  const centerX = width / 2
  const centerY = height / 2
  const radius = Math.min(width, height) / 2 - PADDING

  if (layers.length === 0) {
    return { width, height, segments: [] }
  }

  const arcData = pie<Layer>().value(() => 1).sort(null)(layers)

  const arcGenerator = arc<PieArcDatum<Layer>>()
    .innerRadius(radius * INNER_RADIUS_RATIO)
    .outerRadius(radius)
    .padAngle(PAD_ANGLE)

  const segments = arcData.map((datum) => {
    const path = arcGenerator(datum) ?? ''
    const [x, y] = arcGenerator.centroid(datum)

    return {
      layerId: datum.data.id,
      path,
      centroid: [centerX + x, centerY + y],
    }
  })

  return {
    width,
    height,
    transform: `translate(${centerX}, ${centerY})`,
    segments,
  }
}
