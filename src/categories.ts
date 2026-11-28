// Słownik kategorii komponentów (PLAN.md §5): kolejność jak w menu dokumentacji m3ui.dev.
export const CATEGORIES: { id: string; label: string; labelPl: string }[] = [
  { id: 'buttons', label: 'Buttons', labelPl: 'Przyciski' },
  { id: 'inputs', label: 'Inputs', labelPl: 'Pola i kontrolki' },
  { id: 'feedback', label: 'Feedback', labelPl: 'Komunikaty i postęp' },
  { id: 'data-display', label: 'Data display', labelPl: 'Prezentacja danych' },
  { id: 'navigation', label: 'Navigation', labelPl: 'Nawigacja' },
  { id: 'layout', label: 'Layout', labelPl: 'Układ' },
  { id: 'overlays', label: 'Overlays', labelPl: 'Nakładki' },
  { id: 'tables', label: 'Tables', labelPl: 'Tabele' },
  { id: 'utility', label: 'Utility', labelPl: 'Narzędziowe' },
  { id: 'editors', label: 'Editors', labelPl: 'Edytory' },
  { id: 'advanced', label: 'Advanced', labelPl: 'Zaawansowane' },
  { id: 'map', label: 'Map', labelPl: 'Mapa' },
  { id: 'media', label: 'Media', labelPl: 'Multimedia' },
  { id: 'pdf', label: 'PDF', labelPl: 'PDF' },
  { id: 'flow', label: 'Flow', labelPl: 'Diagramy przepływu' },
  { id: 'gantt', label: 'Gantt', labelPl: 'Gantt i harmonogram' },
  { id: 'draw', label: 'Drawing', labelPl: 'Rysowanie' },
  { id: 'floorplan', label: 'Floor plan', labelPl: 'Plan pomieszczeń' },
  { id: 'undocumented', label: 'Undocumented', labelPl: 'Bez strony dema' },
]

export function categoryOrder(id: string): number {
  const i = CATEGORIES.findIndex((c) => c.id === id)
  return i < 0 ? CATEGORIES.length : i
}

export function categoryLabel(id: string): string {
  const c = CATEGORIES.find((x) => x.id === id)
  return c ? `${c.label} / ${c.labelPl}` : id
}
