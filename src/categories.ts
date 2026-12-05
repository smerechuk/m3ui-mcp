// Component category dictionary: order matches the m3ui.dev documentation menu.
export const CATEGORIES: { id: string; label: string }[] = [
  { id: 'buttons', label: 'Buttons' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'data-display', label: 'Data display' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'layout', label: 'Layout' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'tables', label: 'Tables' },
  { id: 'utility', label: 'Utility' },
  { id: 'editors', label: 'Editors' },
  { id: 'advanced', label: 'Advanced' },
  { id: 'map', label: 'Map' },
  { id: 'media', label: 'Media' },
  { id: 'pdf', label: 'PDF' },
  { id: 'flow', label: 'Flow' },
  { id: 'gantt', label: 'Gantt' },
  { id: 'draw', label: 'Drawing' },
  { id: 'floorplan', label: 'Floor plan' },
  { id: 'games', label: 'Games' },
  { id: 'undocumented', label: 'Undocumented' },
]

export function categoryOrder(id: string): number {
  const i = CATEGORIES.findIndex((c) => c.id === id)
  return i < 0 ? CATEGORIES.length : i
}

export function categoryLabel(id: string): string {
  const c = CATEGORIES.find((x) => x.id === id)
  return c ? c.label : id
}
