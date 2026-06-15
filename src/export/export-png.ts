import { toPng } from 'html-to-image'

import { triggerDownload } from './download.ts'

export async function exportPng(target: HTMLElement, filename: string): Promise<void> {
  await document.fonts.ready

  const dataUrl = await toPng(target, { cacheBust: true })
  triggerDownload(dataUrl, filename)
}
