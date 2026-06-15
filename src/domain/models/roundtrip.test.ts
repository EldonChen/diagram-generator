import { describe, expect, it } from 'vitest'

import {
  chartSchema,
  layerSchema,
  parseProject,
  projectSchema,
  serializeProject,
} from './index.ts'
import { sampleProjectFixture } from './fixtures/sample-project.ts'

describe('domain model roundtrip', () => {
  it('parses and serializes a layer fixture', () => {
    const layer = sampleProjectFixture.charts[0].layers[0]
    const parsed = layerSchema.parse(layer)
    const roundtripped = layerSchema.parse(JSON.parse(JSON.stringify(parsed)))

    expect(roundtripped).toEqual(parsed)
  })

  it('parses and serializes each chart type', () => {
    for (const chart of sampleProjectFixture.charts) {
      const parsed = chartSchema.parse(chart)
      const roundtripped = chartSchema.parse(JSON.parse(JSON.stringify(parsed)))

      expect(roundtripped).toEqual(parsed)
      expect(['pyramid', 'funnel', 'cycle']).toContain(parsed.type)
    }
  })

  it('parses and serializes the sample project fixture', () => {
    const parsed = parseProject(sampleProjectFixture)
    const serialized = serializeProject(parsed)
    const roundtripped = parseProject(serialized)

    expect(roundtripped).toEqual(parsed)
    expect(roundtripped.charts).toHaveLength(3)
    expect(roundtripped.charts.map((chart) => chart.type)).toEqual([
      'pyramid',
      'funnel',
      'cycle',
    ])
  })

  it('rejects invalid chart types', () => {
    const invalid = {
      ...sampleProjectFixture.charts[0],
      type: 'bar',
    }

    expect(() => chartSchema.parse(invalid)).toThrow()
  })

  it('rejects projects with no charts array', () => {
    expect(() =>
      projectSchema.parse({
        id: 'bad',
        name: 'Bad',
      }),
    ).toThrow()
  })
})
