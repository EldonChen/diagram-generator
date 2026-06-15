import { createFileRoute } from '@tanstack/react-router'

import { HomeEntry } from '#/components/home/HomeEntry.tsx'

export const Route = createFileRoute('/')({
  ssr: false,
  component: HomeEntry,
})
