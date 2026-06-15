import type { Layer } from '../models/layer.ts'
import type { GeometrySegment, Size } from './types.ts'

const PADDING = 8
const MIN_WIDTH_RATIO = 0.15

function widthAtFraction(
  fraction: number,
  minWidth: number,
  maxWidth: number,
): number {
  return minWidth + fraction * (maxWidth - minWidth)
}

function trapezoidPath(
  topLeftX: number,
  topY: number,
  topRightX: number,
  bottomRightX: number,
  bottomY: number,
  bottomLeftX: number,
): string {
  return `M${topLeftX},${topY} L${topRightX},${topY} L${bottomRightX},${bottomY} L${bottomLeftX},${bottomY} Z`
}

export function computeTrapezoidStack(
  layers: Layer[],
  size: Size,
  variant: 'pyramid' | 'funnel',
): GeometrySegment[] {
  const { width, height } = size
  const count = layers.length
  if (count === 0) {
    return []
  }

  const drawWidth = width - PADDING * 2
  const drawHeight = height - PADDING * 2
  const layerHeight = drawHeight / count
  const minWidth = drawWidth * MIN_WIDTH_RATIO
  const maxWidth = drawWidth
  const centerX = width / 2

  return layers.map((layer, index) => {
    let topY: number
    let bottomY: number
    let topFraction: number
    let bottomFraction: number

    if (variant === 'pyramid') {
      bottomY = PADDING + drawHeight - index * layerHeight
      topY = PADDING + drawHeight - (index + 1) * layerHeight
      bottomFraction = (count - index) / count
      topFraction = (count - index - 1) / count
    } else {
      topY = PADDING + index * layerHeight
      bottomY = PADDING + (index + 1) * layerHeight
      topFraction = (count - index) / count
      bottomFraction = (count - index - 1) / count
    }

    const topWidth = widthAtFraction(topFraction, minWidth, maxWidth)
    const bottomWidth = widthAtFraction(bottomFraction, minWidth, maxWidth)

    const path = trapezoidPath(
      centerX - topWidth / 2,
      topY,
      centerX + topWidth / 2,
      centerX + bottomWidth / 2,
      bottomY,
      centerX - bottomWidth / 2,
    )

    return {
      layerId: layer.id,
      path,
      centroid: [centerX, (topY + bottomY) / 2],
    }
  })
}
