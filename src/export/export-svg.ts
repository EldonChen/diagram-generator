import { triggerBlobDownload } from './download.ts'

function readSvgDimension(svg: SVGSVGElement, axis: 'width' | 'height'): number {
  const attribute = svg.getAttribute(axis)
  if (attribute) {
    const parsed = Number.parseFloat(attribute)
    if (!Number.isNaN(parsed)) {
      return parsed
    }
  }

  const viewBox = svg.viewBox.baseVal
  return axis === 'width' ? viewBox.width : viewBox.height
}

export function serializeExportTarget(target: HTMLElement): string {
  const svgs = target.querySelectorAll('svg')
  if (svgs.length === 0) {
    throw new Error('Export target does not contain any SVG elements')
  }

  const chartSvg = svgs[0]!
  const width = readSvgDimension(chartSvg, 'width')
  const height = readSvgDimension(chartSvg, 'height')

  const combined = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  combined.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  combined.setAttribute('width', String(width))
  combined.setAttribute('height', String(height))

  const viewBox = chartSvg.getAttribute('viewBox')
  if (viewBox) {
    combined.setAttribute('viewBox', viewBox)
  }

  for (const svg of svgs) {
    for (const child of Array.from(svg.childNodes)) {
      combined.appendChild(child.cloneNode(true))
    }
  }

  return new XMLSerializer().serializeToString(combined)
}

export function exportSvg(target: HTMLElement, filename: string): void {
  const svgString = serializeExportTarget(target)
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  triggerBlobDownload(blob, filename)
}
