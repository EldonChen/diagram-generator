import { z } from 'zod'

import { chartStyleSchema } from './style.ts'
import { layerSchema } from './layer.ts'

export const chartTypeSchema = z.enum(['pyramid', 'funnel', 'cycle'])

export const chartSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: chartTypeSchema,
  layers: z.array(layerSchema),
  style: chartStyleSchema.optional(),
  createdAt: z.iso.datetime().optional(),
  updatedAt: z.iso.datetime().optional(),
})

export type ChartType = z.infer<typeof chartTypeSchema>
export type Chart = z.infer<typeof chartSchema>
