import { useStore } from '@tanstack/react-store'

import { CYCLE_SEGMENT_LIMIT } from './constants.ts'
import { Button } from '#/components/ui/button.tsx'
import { Input } from '#/components/ui/input.tsx'
import type { Chart } from '#/domain/models/chart.ts'
import type { Layer } from '#/domain/models/layer.ts'
import { computeLayout } from '#/domain/geometry/index.ts'
import { getChartTypeDefinition } from '#/charts/chart-type-registry.tsx'
import type { ControlPanelField } from '#/charts/types.ts'
import {
  editorStore,
  getNestedValue,
  selectActiveChart,
  setChartField,
  setChartLayers,
  updateLayer,
} from '#/store/editor-store.ts'

function createLayerId(): string {
  return `layer-${crypto.randomUUID().slice(0, 8)}`
}

function ControlField({ field, chart }: { field: ControlPanelField; chart: Chart }) {
  switch (field.type) {
    case 'text':
    case 'number':
    case 'color': {
      const value = getNestedValue(chart as Record<string, unknown>, field.key)
      const inputType = field.type === 'number' ? 'number' : field.type === 'color' ? 'color' : 'text'

      return (
        <section className="space-y-2">
          <label className="text-sm font-medium" htmlFor={field.key}>
            {field.label}
          </label>
          <Input
            id={field.key}
            type={inputType}
            value={value == null ? '' : String(value)}
            onChange={(event) => {
              const next =
                field.type === 'number'
                  ? event.target.value === ''
                    ? undefined
                    : Number(event.target.value)
                  : event.target.value
              setChartField(field.key, next)
            }}
            required={field.required}
          />
          {field.description ? (
            <p className="text-xs text-muted-foreground">{field.description}</p>
          ) : null}
        </section>
      )
    }

    case 'palette': {
      const palette =
        (getNestedValue(chart as Record<string, unknown>, field.key) as
          | string[]
          | undefined) ?? []

      return (
        <section className="space-y-2">
          <span className="text-sm font-medium">{field.label}</span>
          <div className="space-y-2">
            {palette.map((color, index) => (
              <Input
                key={`${field.key}-${index}`}
                type="color"
                aria-label={`${field.label} ${index + 1}`}
                value={color}
                onChange={(event) => {
                  const next = [...palette]
                  next[index] = event.target.value
                  setChartField(field.key, next)
                }}
              />
            ))}
          </div>
          {field.description ? (
            <p className="text-xs text-muted-foreground">{field.description}</p>
          ) : null}
        </section>
      )
    }

    case 'layers': {
      const showValues = chart.type === 'funnel'
      const isCycleAtSegmentLimit =
        chart.type === 'cycle' && chart.layers.length >= CYCLE_SEGMENT_LIMIT

      return (
        <section className="space-y-3">
          <div>
            <span className="text-sm font-medium">{field.label}</span>
            {field.description ? (
              <p className="text-xs text-muted-foreground">{field.description}</p>
            ) : null}
          </div>

          <div className="space-y-3">
            {chart.layers.map((layer, index) => (
              <div
                key={layer.id}
                className="space-y-2 rounded-md border border-border p-3"
              >
                <label
                  className="text-xs font-medium text-muted-foreground"
                  htmlFor={`${field.key}-${layer.id}-label`}
                >
                  {field.label} {index + 1}
                </label>
                <Input
                  id={`${field.key}-${layer.id}-label`}
                  value={layer.label}
                  onChange={(event) =>
                    updateLayer(layer.id, { label: event.target.value })
                  }
                  aria-label={`${field.label} ${index + 1} label`}
                />
                {showValues ? (
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={layer.value ?? 1}
                    onChange={(event) =>
                      updateLayer(layer.id, {
                        value: Number(event.target.value) || 1,
                      })
                    }
                    aria-label={`${field.label} ${index + 1} value`}
                  />
                ) : null}
                {chart.layers.length > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setChartLayers(chart.layers.filter((item) => item.id !== layer.id))
                    }}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
            ))}
          </div>

          {isCycleAtSegmentLimit ? (
            <p className="text-xs text-destructive" role="alert">
              Cycle charts support at most {CYCLE_SEGMENT_LIMIT} segments.
            </p>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isCycleAtSegmentLimit}
            onClick={() => {
              if (isCycleAtSegmentLimit) {
                return
              }

              const nextLayer: Layer = {
                id: createLayerId(),
                label: `Layer ${chart.layers.length + 1}`,
                ...(showValues ? { value: 1 } : {}),
              }
              setChartLayers([...chart.layers, nextLayer])
            }}
          >
            Add {field.label.slice(0, -1) || 'layer'}
          </Button>
        </section>
      )
    }

    default:
      return null
  }
}

export function ControlPanel() {
  const chart = useStore(editorStore, selectActiveChart)
  const { controlPanelSchema } = getChartTypeDefinition(chart.type)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-border px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Controls
        </p>
        <h2 className="text-sm font-medium capitalize">{chart.type} chart</h2>
      </header>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        {controlPanelSchema.fields.map((field) => (
          <ControlField key={field.key} field={field} chart={chart} />
        ))}
      </div>
    </div>
  )
}
