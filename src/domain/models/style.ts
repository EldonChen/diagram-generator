import { z } from 'zod'

export const customFontMetaSchema = z.object({
  id: z.string(),
  family: z.string(),
  format: z.enum(['woff2', 'truetype']),
})

export const globalStyleSchema = z.object({
  fontFamily: z.string().optional(),
  palette: z.array(z.string()).optional(),
  fonts: z.array(customFontMetaSchema).optional(),
})

export type CustomFontMeta = z.infer<typeof customFontMetaSchema>

export const chartStyleSchema = z.object({
  fontFamily: z.string().optional(),
  palette: z.array(z.string()).optional(),
})

export type GlobalStyle = z.infer<typeof globalStyleSchema>
export type ChartStyle = z.infer<typeof chartStyleSchema>
