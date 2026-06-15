import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { EditorShell } from '#/components/editor/EditorShell.tsx'
import { hydrateEditorFromPersistence } from '#/store/editor-store.ts'

export const Route = createFileRoute('/editor')({
  ssr: false,
  component: EditorPage,
})

function EditorPage() {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    let cancelled = false

    void hydrateEditorFromPersistence().then(() => {
      if (!cancelled) {
        setIsHydrated(true)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  if (!isHydrated) {
    return (
      <div className="flex h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Loading editor…
      </div>
    )
  }

  return <EditorShell />
}
