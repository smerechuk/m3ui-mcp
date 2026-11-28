export const meta = {
  name: 'm3ui-mcp-continue',
  description: 'Kontynuuje budowę serwera MCP i bazy wiedzy M3UI w tools/m3ui-mcp (etapami, z dokończeniem częściowych plików)',
  whenToUse: 'Wznowienie pracy nad tools/m3ui-mcp na dowolnym komputerze. args: { stages?: ["foundation","cards","integrate"], batches?: ["c10-buttons", ...] }',
  phases: [
    { title: 'Prepare', detail: 'zależności, źródła w .cache, odczyt partii z PLAN.md' },
    { title: 'Foundation', detail: 'generator, serwer MCP, zasady M3, luki i plan przebudowy, przykłady/Nuxt, Material Web' },
    { title: 'Cards', detail: 'karty komponentów i composables partiami + przepisy' },
    { title: 'Verify', detail: 'adwersarialna weryfikacja faktów każdej partii i poprawki' },
    { title: 'Integrate', detail: 'build-index, pokrycie, przykłady, ewaluacja, skill, raport' },
  ],
}

// Uruchomienie (w Claude Code, w katalogu projektu):
//   Workflow({ scriptPath: 'tools/m3ui-mcp/workflow/build-kb.workflow.js', args: { stages: ['foundation'] } })
// Etapy można puszczać osobno, żeby zmieścić się w limicie użycia. Bez args: wszystkie etapy.
// args.batches zawęża etap "cards" do wybranych partii z PLAN.md (sekcje 10 i 11).

const A = args || {}
const STAGES = A.stages || ['foundation', 'cards', 'integrate']
const run = s => STAGES.includes(s)

const SPEC = 'docs/prompts/m3ui-mcp-biblioteka.md'
const BASE = `Pracujesz w repozytorium Packio WMS (Node 24). Specyfikacja całego zadania: ${SPEC} — przeczytaj w całości PRZED pracą i stosuj wszystkie jej reguły (hierarchia źródeł P1–P4, prawa i licencje, rozdział generowane/kuratorowane, zasady jakości). Plan lidera i zamrożone schematy: tools/m3ui-mcp/PLAN.md (właściciele plików w sekcji 3, schematy w 6–8, partie w 10–11) — trzymaj się ich. Źródło P1 to pakiety w tools/m3ui-mcp/node_modules/@m3ui-vue/ (przypięte wersje narzędzia; aplikacja Packio może ich nie mieć). Zapisuj WYŁĄCZNIE pliki, które są Twoje; nie ruszaj kodu aplikacji Packio, .env, głównego package.json; nie commituj i nie pushuj. Inni agenci pracują równolegle w sąsiednich katalogach tools/m3ui-mcp.
KONTYNUACJA: poprzedni przebieg został przerwany limitem użycia. Część Twoich plików mogła już powstać: najpierw je przeczytaj, zachowaj to, co poprawne, uzupełnij braki i popraw błędy; nie zaczynaj od zera bez powodu. Pracuj tak, by przerwanie w dowolnym momencie zostawiało spójne, kompletne pliki (pisz plik po pliku, nie wszystko na końcu).`

const PRIORITY = ['c01-inputs-fields', 'c02-inputs-controls', 'c10-buttons', 'c11-nav-bars', 'c12-nav-menus-steps',
  'c13-feedback', 'c14-overlays-tables', 'c09-layout-scaffold', 'c04-data-lists-cards', 'v01-theme-color-adaptive',
  'v02-motion-feedback-effects', 'd01-directives']

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    batches: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, kind: { type: 'string', enum: ['component', 'value', 'directive'] },
      names: { type: 'array', items: { type: 'string' } } }, required: ['id', 'kind', 'names'] } },
    ready: { type: 'boolean' },
    notes: { type: 'string' },
  },
  required: ['batches', 'ready', 'notes'],
}
const WORK_SCHEMA = {
  type: 'object',
  properties: {
    written: { type: 'array', items: { type: 'string' } },
    skipped: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, reason: { type: 'string' } }, required: ['name', 'reason'] } },
    conflicts: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
  required: ['written', 'notes'],
}
const VERIFY_SCHEMA = {
  type: 'object',
  properties: {
    claimsChecked: { type: 'number' }, errors: { type: 'number' }, errorRate: { type: 'number' },
    issues: { type: 'array', items: { type: 'object', properties: { file: { type: 'string' }, claim: { type: 'string' }, truth: { type: 'string' }, source: { type: 'string' } }, required: ['file', 'claim', 'truth'] } },
    fixedInPlace: { type: 'boolean' }, needsRework: { type: 'boolean' },
  },
  required: ['claimsChecked', 'errors', 'errorRate', 'issues', 'needsRework'],
}
const COVERAGE_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    missing: { type: 'array', items: { type: 'object', properties: { kind: { type: 'string' }, name: { type: 'string' } }, required: ['kind', 'name'] } },
    problems: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['ok', 'missing', 'problems', 'summary'],
}
const safe = p => p.catch(() => null)

// ---------- Przygotowanie ----------
phase('Prepare')
const plan = await agent(`${BASE}

Jesteś PRZYGOTOWUJĄCYM (tani krok mechaniczny). W tools/m3ui-mcp:
1. Jeśli brak node_modules lub nie zawiera @m3ui-vue/m3ui-vue: npm ci (albo npm install, gdy brak package-lock).
2. Jeśli brak .cache/m3ui-vue-docs, .cache/m3ui-vue, .cache/m3ui-vue-nuxt, .cache/downloads lub .cache/material-web: uruchom node scripts/fetch-sources.mjs (klonuje przy SHA z SOURCES.lock.json; nie zmieniaj locka). material-web: jeśli skrypt go nie obsługuje, sklonuj shallow https://github.com/material-components/material-web.git do .cache/material-web przy SHA z content/material-web/SOURCE.md.
3. Odczytaj partie z PLAN.md: sekcja 10 (kind "component", nazwy z kolumny Komponenty) i sekcja 11 (kind "value" dla v*, "directive" dla d01). Zwróć pełne listy nazw (213 komponentów, 121 wartości, 11 dyrektyw).
4. Policz, ile plików już istnieje w content/components, content/composables, content/directives, i podaj w notes stan każdego katalogu z sekcji 12 PLAN.md.
ready=true, gdy zależności i .cache są na miejscu.`, { label: 'przygotowanie', phase: 'Prepare', schema: PLAN_SCHEMA, effort: 'low' })
if (!plan || !plan.ready) throw new Error('Przygotowanie nie powiodło się: ' + (plan ? plan.notes : 'brak wyniku'))
log(plan.notes)

// ---------- Fundamenty ----------
let gen = null, server = null, m3 = null, mig = null, ex = null, mweb = null
let m3P = Promise.resolve(null), migP = Promise.resolve(null)
const foundation = []
if (run('foundation')) {
  foundation.push(safe(agent(`${BASE}

Jesteś A1 GENERATOR (pliki wg PLAN.md sekcja 3). build-index.mjs (deterministyczny, P1 + content/** + metadane z .cache → data/*.json wg sekcji 8, plus search-index.json i manifest.json; tabele API wyłącznie z api.json; działa przy niepełnym content/), check-coverage.mjs (pokrycie, walidacja frontmatteru, każdy prop/zdarzenie/slot/wartość unii z treści i przykładów istnieje w api.json, linki źródłowe; --batch, --json; kod ≠ 0 przy błędach), diff-api.mjs. Zaindeksuj też content/material-web/** jako rodzaj "spec" (specyfikacja M3 z Material Web: tokens.json, components/*.md, mapping.json md-* → M*), żeby search i get_guideline mogły je zwracać. Testy determinizmu i spójności. Uruchom build i testy.`, { label: 'A1 generator', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { gen = r }))

  foundation.push(safe(agent(`${BASE}

Jesteś A2 SERWER MCP (pliki wg PLAN.md sekcja 3; README.md: tylko sekcja o narzędziach). Dokończ serwer stdio (@modelcontextprotocol/sdk, zod) z WSZYSTKIMI narzędziami z tabeli „Narzędzia MCP” specyfikacji (bez map_from_nuxt_ui, usuniętego po odrzuceniu Nuxt UI), zasoby m3ui://component/{name}, m3ui://guideline/{topic}, prompt m3ui_build_screen. Uwzględnij rodzaj "spec" (Material Web) w search i get_guideline. Offline (data/*.json; get_demo_source także .cache). Wyszukiwanie z synonimami PL↔EN, nazwa dokładna na 1. miejscu. check_template na @vue/compiler-sfc. Testy na fixtures i na prawdziwym data/, gdy istnieje. Start < 1 s; ręczne wywołanie przez stdio (initialize, tools/list, tools/call).`, { label: 'A2 serwer MCP', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { server = r }))

  m3P = safe(agent(`${BASE}

Jesteś A3 ZASADY M3 I EXPRESSIVE: content/foundations/** i content/expressive/** (lista id: PLAN.md sekcja 12; 6 plików foundations już istnieje — przejrzyj i dokończ resztę). Źródła P3: Context7 (/websites/m3_material_io; resolve-library-id i query-docs przez ToolSearch), m3.material.io, design.google expressive research, oraz content/material-web/** (tokeny i specyfikacja z kodu Google, Apache 2.0). Zasady własnymi słowami, link przy każdej zasadzie, dla każdej mechanizm M3UI sprawdzony w P1 albo „brak w M3UI”. Wskazówki dla dwóch interfejsów Packio (telefon w magazynie vs panel kierownika). Braki w notes.`, { label: 'A3 zasady M3 Expressive', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { m3 = r; return r })
  foundation.push(m3P)

  migP = safe(agent(`${BASE}

Jesteś A4 LUKI M3UI PRZY PRZEBUDOWIE OD ZERA: tylko content/gaps.md (przeredaguj istniejący plik). Decyzja właściciela (2026-11-27): Nuxt UI jest odrzucony, katalog app/ zostanie usunięty, a Packio WMS zostanie zbudowany od nowa na M3UI. NIE twórz mapy migracji i nie pisz o Nuxt UI jako punkcie odniesienia (content/migration/ i narzędzie map_from_nuxt_ui zostały usunięte; nie ma też pola nuxtUi we frontmatterze). Źródła: docs/PACKIO_WMS_PRODUCT_SPEC.md, ARCHITECTURE.md, CLAUDE.md, P1 M3UI, content/foundations i content/material-web. Dla funkcji potrzebnych w aplikacji (skaner z kamery, tabele z filtrami i zapamiętanymi kolumnami, formularze, powiadomienia, nawigacja dwóch interfejsów: magazynier na telefonie i panel kierownika) wypisz, czego M3UI nie ma i czym to zastąpić (kompozycja komponentów albo własny komponent).`, { label: 'A4 luki i przebudowa', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { mig = r; return r })
  foundation.push(migP)

  foundation.push(safe(agent(`${BASE}

Jesteś A5 PRZYKŁADY, NUXT, SYNONIMY, IKONY, KONFLIKTY (pliki wg PLAN.md sekcja 3). examples/<id>.md dla 22 aplikacji z .cache/m3ui-vue-docs/src/examples (BEZ kopiowania kodu: brak licencji) — streszczenie, wzorce, użyte komponenty/composables, techniki, link GitHub@SHA i m3ui.dev. nuxt/: 6 plików z PLAN.md sekcja 12 (z dist/module.d.mts, README, runtime/plugin.js, CHANGELOG, .cache/issues), z porównaniem do konfiguracji m3ui w nuxt.config.ts Packio, jeśli tam jest. synonyms.json (≥ 300 haseł PL↔EN), icons-pl.json (≥ 300 polskich synonimów ikon Material Symbols z metadanych w .cache/downloads). conflicts.md: rozbieżności z PLAN.md sekcja 1 i zgłoszone przez innych.`, { label: 'A5 przykłady i Nuxt', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { ex = r }))

  foundation.push(safe(agent(`${BASE}

Jesteś A6 MATERIAL WEB: wyłącznie content/material-web/** (część już istnieje: overview, tokens, SOURCE.md, 9 kart komponentów — przejrzyj i dokończ). Źródło: .cache/material-web (Apache 2.0, referencyjna implementacja M3 od Google; źródło specyfikacji M3, NIE API M3UI). Dokończ components/<md-nazwa>.md dla KAŻDEGO komponentu Material Web (pełna lista z repo: m.in. menu, list, dialog, tabs, select, progress, divider, ripple, focus-ring, elevation…): warianty, wymiary, kształty, stany, najważniejsze tokeny md.comp.*, klawiatura, ARIA, formularze, pułapki, odpowiedniki M3UI sprawdzone w api.json z różnicami. Dodaj mapping.json ([{ mdComponent, m3ui, specUrl, notes, differences }]) i a11y-patterns.md (focus ring, roving tabindex, nawigacja menu/list, focus trap dialogu vs M3UI: src/composables, np. _useMenuNav, _useEscapeStack). Frontmatter z sources (material-web@<sha>:<plik>, URL) i keywords EN + PL.`, { label: 'A6 Material Web', phase: 'Foundation', schema: WORK_SCHEMA })).then(r => { mweb = r }))
}

// ---------- Karty → weryfikacja → poprawki ----------
let cards = [], recipes = null
const cardsDone = (async () => {
  if (!run('cards')) return
  let items = plan.batches.filter(b => b.names && b.names.length)
  if (A.batches) items = items.filter(b => A.batches.includes(b.id))
  items.sort((a, b) => (PRIORITY.indexOf(a.id) < 0 ? 99 : PRIORITY.indexOf(a.id)) - (PRIORITY.indexOf(b.id) < 0 ? 99 : PRIORITY.indexOf(b.id)))
  log(`Karty: ${items.length} partii (${items.map(i => i.id).join(', ')})`)
  const dir = k => k === 'component' ? 'components' : k === 'value' ? 'composables' : 'directives'

  const work = pipeline(items,
    item => agent(`${BASE}

Jesteś PISARZEM KART, partia ${item.id}. Twoje pliki: tools/m3ui-mcp/content/${dir(item.kind)}/<nazwa>.md wyłącznie dla: ${item.names.join(', ')}.
Dla każdej pozycji przeczytaj: wpis w dist/api.json, źródło w node_modules/@m3ui-vue/m3ui-vue/src, test z src/__tests__ jeśli jest, stronę dema w .cache/m3ui-vue-docs (tylko do zrozumienia, nie kopiuj), CHANGELOG, a dla komponentów M3 także odpowiednik w content/material-web/components (jeśli jest) jako specyfikację. Napisz część KURATOROWANĄ wg PLAN.md (frontmatter sekcja 6, kolejność sekcji 7), bez przepisywania tabel API. Minimum 3 własne przykłady SFC na komponent (minimalny, typowy, zaawansowany) + przykład Packio, gdy ma sens; Nuxt (auto-import, useM3*) i Vue (importy z właściwego entry). Każde twierdzenie o zachowaniu z odnośnikiem (PLAN.md sekcja 4); wnioski oznacz "inferred from source". Keywords EN + PL. Gdy check-coverage.mjs działa, uruchom go z --batch dla swoich nazw i popraw błędy.`,
      { label: `pisz: ${item.id}`, phase: 'Cards', schema: WORK_SCHEMA }),
    (written, item) => agent(`${BASE}

Jesteś WERYFIKATOREM (adwersarialnym) partii ${item.id} — nie pisałeś jej. Pliki: karty ${item.names.join(', ')} w tools/m3ui-mcp/content/${dir(item.kind)}/.
Załóż, że autor się mylił. Sprawdź z kodem P1 co najmniej 20% twierdzeń w KAŻDEJ karcie, zawsze: każdy prop/zdarzenie/slot/wartość unii w przykładach i tekście, nazwy auto-importu Nuxt, entry, klawiatura/ARIA/SSR, odnośniki plik:wiersz; czy nic nie jest skopiowane z m3ui-vue-docs. Policz claimsChecked, errors, errorRate. Drobne błędy (do 3%) popraw od razu (fixedInPlace=true) i wypisz w issues. needsRework=true, gdy errorRate > 0.03 albo brakuje kart. Zapis: tools/m3ui-mcp/verification/${item.id}.md.`,
      { label: `weryfikuj: ${item.id}`, phase: 'Verify', schema: VERIFY_SCHEMA, effort: 'high' }).then(v => ({ v, item, written })),
    ({ v, item, written }) => {
      if (!v || !v.needsRework) return { item: item.id, verify: v, written }
      return agent(`${BASE}

Jesteś POPRAWIAJĄCYM partii ${item.id} (errorRate ${v.errorRate}). Błędy: ${JSON.stringify(v.issues).slice(0, 12000)}
Popraw je w kartach ${item.names.join(', ')}, przejrzyj ponownie z kodem P1 CAŁĄ partię (te same błędy zwykle się powtarzają), uzupełnij brakujące karty. Dopisz „Poprawki” do tools/m3ui-mcp/verification/${item.id}.md.`,
        { label: `popraw: ${item.id}`, phase: 'Verify', schema: WORK_SCHEMA }).then(fix => ({ item: item.id, verify: v, written, fix }))
    },
  )

  const rec = Promise.all([m3P, migP]).then(() => (A.batches ? null : agent(`${BASE}

Jesteś B8 PRZEPISY: content/recipes/** (18 id z PLAN.md sekcja 12, plus przydatne dla WMS: kolejka zadań magazyniera, szczegóły zamówienia, skan z kamery, tryb offline/kolejka, panel kierownika z tabelą i filtrami). Przeczytaj content/foundations, content/expressive, content/gaps.md, content/material-web. Każdy: kiedy, komponenty (sprawdzone w api.json), zasada M3 z odnośnikiem, pełny kod SFC (Nuxt, auto-import), warianty compact vs expanded, pułapki.`,
    { label: 'B8 przepisy', phase: 'Cards', schema: WORK_SCHEMA }))).catch(() => null)

  const [w, r] = await Promise.all([work, rec])
  cards = (w || []).filter(Boolean)
  recipes = r
})()

await Promise.all([...foundation, cardsDone])
if (run('cards')) log(`Karty: ${cards.length} partii zakończonych, ${cards.filter(c => c.fix).length} poprawianych po weryfikacji`)

if (!run('integrate')) return { stages: STAGES, foundation: { gen, server, m3, mig, ex, mweb }, cards: cards.map(c => ({ id: c.item, rate: c.verify?.errorRate, reworked: !!c.fix })) }

// ---------- Integracja ----------
phase('Integrate')
let coverage = null
for (let round = 0; round < 3; round++) {
  coverage = await agent(`${BASE}

Jesteś C1 POKRYCIE I SPÓJNOŚĆ (runda ${round + 1}). W tools/m3ui-mcp uruchom build-index.mjs i check-coverage.mjs na pełnej treści. Napraw błędy generatora i drobne błędy spójności (frontmatter, linki, nieistniejące propy — zgodnie z api.json). ok=true tylko przy kodzie wyjścia 0. W missing pozycje bez karty/wpisu (kind: component|value|type|directive|entry|guideline|recipe|spec), w problems pozostałe błędy wymagające pisania treści.`,
    { label: `C1 pokrycie r${round + 1}`, phase: 'Integrate', schema: COVERAGE_SCHEMA })
  if (!coverage || coverage.ok || !coverage.missing.length) break
  const groups = []
  for (let k = 0; k < coverage.missing.length; k += 12) groups.push(coverage.missing.slice(k, k + 12))
  log(`Runda ${round + 1}: brakuje ${coverage.missing.length} pozycji → ${groups.length} agentów uzupełniających`)
  await parallel(groups.map((g, gi) => () => agent(`${BASE}

Jesteś UZUPEŁNIAJĄCYM (runda ${round + 1}, grupa ${gi + 1}). Brakujące pozycje: ${JSON.stringify(g)}. Napisz dla nich karty/wpisy wg PLAN.md, z tą samą dyscypliną źródeł. Twoje pliki to wyłącznie karty tych pozycji.`,
    { label: `uzupełnij r${round + 1}.${gi + 1}`, phase: 'Integrate', schema: WORK_SCHEMA })))
}

const [examplesCheck, evalCheck] = await parallel([
  () => agent(`${BASE}

Jesteś C3 PRZYKŁADY (pliki: scripts/check-examples.mjs, tests/examples/**, .cache/examples-tmp/**, poprawki wyłącznie bloków kodu w content/**). Każdy blok Vue/TS z content/ przez check_template i parsowanie/typecheck TypeScript; ≥ 20 przykładów wyrenderuj przez @vue/server-renderer z createM3UI bez błędów i ostrzeżeń. Napraw błędne przykłady. Wynik: VERIFICATION.md, sekcja C3.`,
    { label: 'C3 przykłady', phase: 'Integrate', schema: WORK_SCHEMA }),
  () => agent(`${BASE}

Jesteś C4 EWALUACJA WYSZUKIWANIA (pliki: tests/eval.json, tests/eval.test.ts; content/synonyms.json i keywords tylko dla trafności). ≥ 60 pytań (połowa po polsku: opisowe, np. „pole z maską telefonu”, „pasek postępu w kroku”, „jak dać ekranowi kolor z logo firmy”, „tabela z kolumnami i filtrem”, „token md.sys.color.surface-container w M3UI”). Progi: top-3 ≥ 90%, top-1 ≥ 70%. Iteruj (synonimy, wagi pól w src/search.ts — minimalnie) do spełnienia. Wynik: VERIFICATION.md, sekcja C4.`,
    { label: 'C4 ewaluacja', phase: 'Integrate', schema: WORK_SCHEMA }),
])

const final = await agent(`${BASE}

Jesteś LIDEREM w fazie 4 (integracja i raport). Wyniki: pokrycie=${JSON.stringify(coverage)}, C3=${JSON.stringify(examplesCheck?.notes || null)}, C4=${JSON.stringify(evalCheck?.notes || null)}, weryfikacje partii=${JSON.stringify(cards.map(c => ({ id: c.item, rate: c.verify?.errorRate, reworked: !!c.fix })))}.
1. Ostatni build-index + check-coverage + determinizm + npm test w tools/m3ui-mcp; napraw drobiazgi.
2. Sprzeczności do content/conflicts.md, luki do content/gaps.md; scal verification/*.md w VERIFICATION.md (podsumowanie C2 na górze).
3. Dokończ README.md (po polsku: co to, uruchomienie, aktualizacja: fetch-sources → diff-api → przegląd kart → build-index → check-coverage → testy). Usuń lub zaktualizuj HANDOFF.md.
4. .claude/skills/m3ui/SKILL.md wg sekcji „Integracja z Packio” specyfikacji.
5. NIE zapisuj .mcp.json ani CLAUDE.md: proponowana treść w REPORT.md.
6. Główne npm run check: wykluczenia tools/m3ui-mcp w eslint.config.mjs / knip.json / tsconfig tylko jeśli konieczne (minimalnie, komentarz po polsku); rozróżnij błędy spowodowane tools/m3ui-mcp (napraw) od istniejących wcześniej (tylko wypisz). Nie uruchamiaj typecheck/build, jeśli działa serwer dev.
7. Serwer na żywo przez stdio: 5 wywołań (search PL, get_component, get_guideline, check_template) z wynikami w raporcie.
8. REPORT.md wg „Raport końcowy” specyfikacji + checklista „Definicja gotowe” z [x]/[ ] + lista plików do dodania w gicie po nazwie.
Zwróć treść raportu (markdown).`, { label: 'lider: integracja i raport', phase: 'Integrate', effort: 'high' })

return { report: final, coverage }
