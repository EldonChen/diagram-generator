import { z } from 'zod'

import { chartSchema } from './chart.ts'
import { globalStyleSchema } from './style.ts'

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  charts: z.array(chartSchema),
  globalStyle: globalStyleSchema.optional(),
  createdAt: z.iso.datetime().optional(),
  updatedAt: z.iso.datetime().optional(),
})

export type Project = z.infer<typeof projectSchema>

export function parseProject(data: unknown): Project {
  return projectSchema.parse(data)
}

export function serializeProject(project: Project): unknown {
  return JSON.parse(JSON.stringify(project))
}
