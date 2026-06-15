import { z } from 'zod'

export const layerSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.number().positive().optional(),
  color: z.string().optional(),
})

export type Layer = z.infer<typeof layerSchema>
