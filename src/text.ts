// Normalizacja tekstu i podpowiedzi „Did you mean” (bez zależności).

/** Małe litery, bez znaków diakrytycznych (ł → l), pojedyncze spacje. */
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** camelCase / PascalCase → kebab-case (`modelValue` → `model-value`, `MButton` → `m-button`). */
export function kebab(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

/** kebab-case → camelCase (`model-value` → `modelValue`). */
export function camel(value: string): string {
  return value.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())
}

/** kebab-case → PascalCase (`m-button` → `MButton`). */
export function pascal(value: string): string {
  const c = camel(value)
  return c.charAt(0).toUpperCase() + c.slice(1)
}

/** Klucz porównania nazw zdarzeń i propów: bez myślników, małe litery (`update:model-value` = `update:modelValue`). */
export function looseKey(value: string): string {
  return value.replace(/-/g, '').toLowerCase()
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]!
}

/** Najbliższe nazwy: odległość edycyjna względna do długości, plus zawieranie się podciągu. */
export function closest(query: string, candidates: Iterable<string>, limit = 3): string[] {
  const q = query.toLowerCase()
  const scored: { name: string; score: number }[] = []
  for (const name of candidates) {
    const n = name.toLowerCase()
    const d = levenshtein(q, n)
    const rel = d / Math.max(q.length, n.length)
    let score = rel
    if (n.includes(q) || q.includes(n)) score = Math.min(score, 0.35 - Math.min(q.length, n.length) / 100)
    if (n.startsWith(q) || q.startsWith(n)) score -= 0.05
    if (score <= 0.45) scored.push({ name, score })
  }
  scored.sort((a, b) => a.score - b.score || a.name.length - b.name.length || (a.name < b.name ? -1 : 1))
  return scored.slice(0, limit).map((s) => s.name)
}
