import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { chartTypeRegistry } from '#/charts/chart-type-registry.tsx'
import { sampleProjectFixture } from '#/domain/models/fixtures/sample-project.ts'

describe('render-charts', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it.each(sampleProjectFixture.charts)(
    'renders $type chart via ChartTypeRegistry without errors',
    (chart) => {
      const { component: ChartComponent } = chartTypeRegistry[chart.type]

      render(<ChartComponent chart={chart} />)

      expect(screen.getByRole('img', { name: chart.name })).toBeTruthy()
      expect(consoleErrorSpy).not.toHaveBeenCalled()
    },
  )

  it('registers distinct control panel schemas per chart type', () => {
    const schemas = Object.values(chartTypeRegistry).map(
      (entry) => entry.controlPanelSchema,
    )

    expect(schemas[0]).not.toEqual(schemas[1])
    expect(schemas[1]).not.toEqual(schemas[2])
    expect(schemas[0]).not.toEqual(schemas[2])
  })
})
