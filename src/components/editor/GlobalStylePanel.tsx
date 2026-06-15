import { useRef, type ChangeEvent } from 'react'
import { useStore } from '@tanstack/react-store'

import { Button } from '#/components/ui/button.tsx'
import { Input } from '#/components/ui/input.tsx'
import {
  addGlobalPaletteColor,
  editorStore,
  setGlobalStyleField,
  updateGlobalPalette,
  uploadProjectFont,
} from '#/store/editor-store.ts'

export function GlobalStylePanel() {
  const project = useStore(editorStore, (state) => state.project)
  const palette = project.globalStyle?.palette ?? []
  const fontFamily = project.globalStyle?.fontFamily ?? ''
  const uploadedFonts = project.globalStyle?.fonts ?? []
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFontUpload(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    await uploadProjectFont(file)
    event.target.value = ''
  }

  return (
    <section className="space-y-4 border-b border-border pb-6">
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Project style
        </p>
        <p className="text-sm text-muted-foreground">
          Default palette and font for new charts
        </p>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Color palette</span>
        <div className="space-y-2">
          {palette.map((color, index) => (
            <Input
              key={`global-palette-${index}`}
              type="color"
              aria-label={`Project palette ${index + 1}`}
              value={color}
              onChange={(event) => updateGlobalPalette(index, event.target.value)}
            />
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => addGlobalPaletteColor()}>
          Add color
        </Button>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="global-font-family">
          Default font
        </label>
        <Input
          id="global-font-family"
          value={fontFamily}
          onChange={(event) => setGlobalStyleField('fontFamily', event.target.value)}
          placeholder="Inter, sans-serif"
        />
        {uploadedFonts.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {uploadedFonts.map((font) => (
              <Button
                key={font.id}
                type="button"
                variant={fontFamily === font.family ? 'default' : 'outline'}
                size="sm"
                onClick={() => setGlobalStyleField('fontFamily', font.family)}
              >
                {font.family}
              </Button>
            ))}
          </div>
        ) : null}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".woff2,.ttf"
            className="hidden"
            aria-label="Upload font file"
            onChange={(event) => void handleFontUpload(event)}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Upload font (.woff2, .ttf)
          </Button>
        </div>
      </div>
    </section>
  )
}
