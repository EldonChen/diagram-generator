const UI_PREFERENCES_KEY = 'diagram-generator:ui-preferences'

export type UiPreferences = {
  panelWidth?: number
  lastProjectId?: string | null
}

export function loadUiPreferences(): UiPreferences {
  const raw = localStorage.getItem(UI_PREFERENCES_KEY)
  if (!raw) {
    return {}
  }

  try {
    const parsed = JSON.parse(raw) as Partial<UiPreferences>
    return {
      ...(typeof parsed.panelWidth === 'number' ? { panelWidth: parsed.panelWidth } : {}),
      ...(parsed.lastProjectId !== undefined
        ? { lastProjectId: parsed.lastProjectId }
        : {}),
    }
  } catch {
    return {}
  }
}

export function saveUiPreferences(preferences: UiPreferences): void {
  const current = loadUiPreferences()
  const next: UiPreferences = {
    ...current,
    ...preferences,
  }

  localStorage.setItem(UI_PREFERENCES_KEY, JSON.stringify(next))
}
