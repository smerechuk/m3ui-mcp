# Weryfikacja partii c20-flow-gantt-draw-floor (C2, adwersarialnie)

Weryfikator: niezależny agent (nie pisał partii). Data: 2026-11-28.
Karty: MFlow, MFlowControls, MFlowHandle, MFlowMinimap, MFlowNode, MGantt, MGanttControls, MResourceTimeline, MDrawCanvas, MDrawLayers, MDrawToolbar, MFloorPlan, MFloorPlanInspector, MFloorPlanToolbar (`content/components/`).
Źródło prawdy: `node_modules/@m3ui-vue/m3ui-vue` 1.6.0 (`src/components/*.vue`, `src/composables/`, `dist/api.json`, `src/__tests__/`), `.cache/m3ui-vue/CHANGELOG.md`, `.cache/m3ui-vue-docs` (SHA 51b7fdc), `@m3ui-vue/nuxt` `dist/module.mjs`.

## Wynik

| Wskaźnik | Wartość |
|---|---|
| Sprawdzone twierdzenia | ok. 474 (28-45 na kartę, w każdej karcie znacznie powyżej progu 20%) |
| Błędy | 11 |
| Odsetek błędów | 2,3% (partia), poniżej progu 3% |
| Poprawione na miejscu | tak, wszystkie 11 |
| Wymaga ponownej pracy | nie (karty: 14/14; błędy poniżej progu i poprawione) |

Sprawdzone twierdzenia na kartę (przybliżenie): MFlow 45, MFlowControls 30, MFlowHandle 30, MFlowMinimap 28, MFlowNode 32, MGantt 45, MGanttControls 30, MResourceTimeline 40, MDrawCanvas 38, MDrawLayers 28, MDrawToolbar 28, MFloorPlan 40, MFloorPlanInspector 32, MFloorPlanToolbar 28.

Odsetki na kartę przed poprawkami: MFloorPlanToolbar 10,7% (3/28), MFloorPlanInspector 3,1% (1/32), MFlowHandle 6,7% (2/30), MFlowNode 3,1% (1/32), MFloorPlan 5,0% (2/40), MGantt 2,2% (1/45), MResourceTimeline 2,5% (1/40); pozostałe karty 0%. Żaden błąd nie dotyczy nieistniejącego propu, zdarzenia, slotu, wartości unii, klucza lokalizacji ani nazwy auto-importu. Siedem z jedenastu to błędy typów w przykładach (wykryte przez `vue-tsc`, nie przez `check-coverage`), jeden to zbyt bliska kopia układu z dema m3ui-vue-docs, jeden to zła lista aplikacji przykładowych, dwa to nieścisłości opisu. Po poprawkach każda karta ma 0 znanych błędów, `check-coverage.mjs --batch c20-flow-gantt-draw-floor` kończy się: 0 errors, 0 warnings.

## Co sprawdzono w każdej karcie

- Każdy prop, zdarzenie, slot, wartość unii i wartość domyślna użyte w tekście i przykładach, z `dist/api.json` oraz `defineProps`/`defineEmits`/`defineSlots` źródeł. Dodatkowo skryptem: każdy komponent `M*`, prop, `v-model`, zdarzenie i slot w każdym bloku ```vue``` (parser `@vue/compiler-sfc`, na dwóch próbkach z celowo błędnymi nazwami potwierdzono, że skrypt je wykrywa): 0 nieznanych. Każdy identyfikator w backtickach (komponent, composable, typ, klucz lokalizacji `flow*`/`gantt*`/`draw*`/`floor*`/`timeline*`) istnieje w `api.json`.
- Wartości liczbowe i czasowe: długie przytrzymanie 450 ms (MFlow) i 250/350 ms (MGantt), 350 ms (MResourceTimeline), okno scalania strzałek 800 ms, `OVERSCAN` 6, stos cofania 100 (MFlow, MGantt, MResourceTimeline, MDrawCanvas, MFloorPlan), próg 600 px i wcięcie 20/12 px, domyślna szerokość listy 220 px, snap 15 min przy `pxPerDay >= 192`, minimapa `* 1.1`, `text` = 4 × `size` (min 12), wymiary uchwytu 10 px.
- Klawiatura i ARIA: skróty MFlow (Ctrl+Z/Y/A/C/X/D/V, `+`/`-`/`!`, strzałki), treegrid MGantt (Alt+strzałki, Ctrl+`]`/`[`, F2, Enter), klawisze rezerwacji MResourceTimeline, klawisze MDrawCanvas i MFloorPlan, role (`application`, `toolbar`, `group`, `img`, `treegrid`, `separator`, `button`) i `aria-*`. `beforeDelete` respektowane także przez przycisk usuwania w `MFlowControls` (`remove()` wywołuje strażnika).
- Zachowanie z kodu: `flow.remove` a `beforeDelete`, wstrzykiwanie kontekstu (`FLOW_KEY`, `DRAW_KEY`, `TIMELINE_CONTROLS_KEY`, `FLOOR_PLAN_KEY`) i komunikaty błędów, `hasList`/`foldable` w obu hostach `MGanttControls`, `coalesce` edycji `ctx.update` (1 s), grupy narzędzi i „ostatnie narzędzie” w `MDrawToolbar`, przesuwanie warstw (`move(id, ±1)`), pozycje domyślne uchwytów, `nodeColor` ignorowane dla `group`.
- SSR: `Math.random()` w `patternId` MFlow (nie `useId`), `useId()` w MDrawCanvas, `ready=false`/`visibility:hidden`, `Date.now()` w `extent` MGantt i MResourceTimeline, `base = 1` w MFloorPlan, test `ssr.test.ts`.
- Odnośniki `plik:wiersz` do kodu i testów (zakresy w granicach pliku, wskazują właściwą treść; sprawdzone m.in. `MFlow.test.ts` 104-119, 162-182, 330-337, 369-388, 688-731, 784-795, `MGantt.test.ts` 51-87, 114-123, 132-176, 199-213, 228-234, `MDrawCanvas.test.ts` 52-57, 105-108), wpisy CHANGELOG (wersje `since`: MFlow, MGantt, MResourceTimeline, MDrawCanvas/Toolbar/Layers 1.3.0, MFloorPlan 1.3.0, MFloorPlanToolbar i MFloorPlanInspector 1.3.1).
- Auto-import Nuxt: wszystkie 14 nazw i punkty wejścia (`/flow`, `/gantt`, `/draw`, główny dla floorplan) zgodne z `components[].import`; `module.mjs:52-57` rejestruje komponenty z `api.json`.
- Aplikacje przykładowe w sekcji Demo sprawdzone przeszukaniem `.cache/m3ui-vue-docs/src/examples` (MFlow: automations, circuits, maxflow, org; MFlowControls: te same; MFlowHandle: tylko automations i circuits (karta podawała też maxflow, poprawione); MFlowMinimap: automations, circuits, org; MFlowNode: automations; MGantt: roadmap; MGanttControls: roadmap, shifts; MResourceTimeline: shifts; MDrawCanvas/Layers/Toolbar: sketchbook; MFloorPlan: floor; Inspector i Toolbar: brak).
- Przykłady: wszystkie 42 bloki wyekstrahowane do plików tymczasowych w `.cache/` i sprawdzone `vue-tsc` (strict, bez `strictTemplates`; bloki Nuxt z doklejonymi importami). Przed poprawkami 8 bloków z błędami typów (patrz niżej), po poprawkach 0.
- Kopiowanie z m3ui-vue-docs: porównanie 6-gramów tokenów każdego bloku z każdym plikiem repozytorium dem, plus dokładne dopasowanie wierszy ≥ 45 znaków. Wspólne są wyłącznie importy i pojedyncze tagi z propami. Jeden wyjątek, poniżej.

## Znalezione błędy i poprawki

Wszystkie poprawione w plikach kart.

### MFlowHandle (2)

1. Examples/Typical: szablon węzła `#node-gate` powtarzał układ i ciąg klas z dema `m3ui-vue-docs` (`pages/components/flow/MFlowHandle.vue`, „Typed Ports”): `w-40 rounded-md border bg-surface-container-low py-2`, `:class="selected ? 'border-primary' : 'border-outline-variant'"`, `px-3 pb-1 text-title-small`, `relative px-3 text-right text-body-small text-on-surface-variant`. Repozytorium dem nie ma licencji, a zasada partii zabrania kopiowania dem. Szablon przepisany własnym układem (`<section>` z nagłówkiem `bg-tertiary-container`, lista `<ul>` z wierszami portów, obramowanie `border-secondary` po zaznaczeniu), te same propy `MFlowHandle` (`id`, `type`, `position`).
2. Demo: „Example apps that use it: `automations`, `circuits`, `maxflow`”. `MFlowHandle` występuje w aplikacjach `automations` (`components/StepNode.vue`) i `circuits` (`components/PartView.vue`), a `maxflow` go nie używa. Poprawione na `automations`, `circuits`.

### MFlowNode (1)

3. Examples/Advanced (Nuxt): `ref([...])` z literałami wyprowadza zbyt wąski typ, więc `nodes.value = nodes.value.map(...)` z `data: { ...n.data, active }` nie przechodzi `vue-tsc` (TS2322, `subtitle` raz `string`, raz `undefined`). Poprawione na `ref<FlowNode[]>` i `ref<FlowEdge[]>` z `import type { FlowEdge, FlowNode } from '@m3ui-vue/m3ui-vue/flow'`.

### MGantt (1)

4. Examples/Advanced (Nuxt): `ref([...])` z `color: 'tertiary'` daje `string`, niezgodne z unią `GanttTask.color` (TS2322 przy `v-model:tasks`). Poprawione na `ref<GanttTask[]>` z `import type { GanttTask } from '@m3ui-vue/m3ui-vue/gantt'`.

### MResourceTimeline (1)

5. Anatomy: „warning icon when conflicting” bez zastrzeżeń. Ikona `warning` jest częścią domyślnej zawartości bloku (nie slotu `#event`) i pojawia się tylko, gdy blok jest szerszy niż 72 px (`MResourceTimeline.vue:1026`). Doprecyzowane w tekście. Sam konflikt (obrys `error`, zbiór `conflicts`) opisany poprawnie.

### MFloorPlan (2)

6. Examples/Typical: `ref<{ context: FloorPlanContext } | null>` jako typ referencji szablonu. `ref<T>` głęboko rozwija `Ref` w `T`, więc `context.tables` staje się `FloorTable[]`, a nie `Ref<FloorTable[]>`, i `:plan="planRef"` nie przechodzi `vue-tsc` (TS2322 na `MFloorPlanToolbar` i `MFloorPlanInspector`). Poprawione na `ref<InstanceType<typeof MFloorPlan> | null>(null)`, bez importu `FloorPlanContext`. Sprawdzone osobnym plikiem: toolbar, inspektor i `planRef.context.selection.value = []` przechodzą.
7. Examples/Advanced (Nuxt): `ref([...])` z `badge: '12 pal.'` w jednym elemencie wyprowadza `badge: string` / `badge?: undefined`, a `moveShipment` przypisuje `badge: from.badge` (`string | number | undefined`), co daje TS2322. Poprawione na lokalny `interface Station` (z `badge?: string | number`) i `ref<Station[]>`. Typ `FloorTable` nie jest w `api.json`, więc `check-coverage` odrzuca import `FloorTable` z głównego punktu wejścia; stąd własny interfejs.

### MFloorPlanToolbar (3)

8. Examples/Minimal: ten sam błąd typu referencji szablonu co w pkt 6. Poprawione.
9. Examples/Typical: to samo, a dodatkowo `planRef.context.selection.value` w szablonie dawał TS2551 (typ referencji sugerował tablicę zamiast `Ref`). Poprawione tą samą zmianą typu.
10. Usage / When not to use: podwójny nawias „((`MFloorPlan` not in edit mode))” i niejasne sformułowanie. Poprawione na „Read-only service screens (`MFloorPlan` not `editable`)”.

### MFloorPlanInspector (1, w dwóch blokach)

11. Examples/Minimal i Typical: ten sam błąd typu referencji szablonu (`ref<{ context: FloorPlanContext } | null>`), TS2322 na `:plan="planRef"`. Poprawione na `ref<InstanceType<typeof MFloorPlan> | null>(null)` w obu blokach.

Liczenie: ta sama przyczyna (zły typ referencji szablonu) w jednej karcie liczona jest raz na blok, jeśli bloki są niezależne (MFloorPlanToolbar: pkt 8 i 9), a oba bloki MFloorPlanInspector liczone są jako jeden błąd (pkt 11, ta sama zmiana w obu). Łącznie błędów: 11 (pkt 1-11).

## Uwagi bez wpływu na wynik (niepoprawiane)

- Składnia `#['node-box']="..."` (nawias z literałem tekstowym) w przykładach MFlowHandle, MFlowNode i MGantt kompiluje się poprawnie (`@vue/compiler-sfc`: slot `node-box`), ale jest nietypowa. Zostawiona celowo: `check-coverage.mjs` zna slot dynamiczny tylko w tej postaci (zapis statyczny `#node-box` daje `unknown-slot`). Wniosek dla autora skryptu: `check-coverage` powinien akceptować `#node-<type>`, `#edge-<type>`, `#cell-<key>` zapisane statycznie, bo to naturalna składnia Vue.
- `MFlowControls` Typical: `<MFlowControls position="bottom-center" orientation="horizontal" history>` jest identyczne co do tagu z demem upstream; to użycie API, nie treść do ochrony, więc bez zmian.
- Typy `FloorTable`, `FloorArea`, `FloorWall`, `FloorDecor` są eksportowane z pakietu (CHANGELOG 1.3.1, `vue-tsc` je rozpoznaje), ale nie występują w `api.json` `types`; luka w generowanym API, nie błąd kart.
- `api.json` `exposed` dla `MFlow` nie wymienia `fitView` (kolizja z propem o tej samej nazwie), a rzeczywisty `defineExpose(context)` go zawiera (`MFlow.vue:2192, 2276`); przykłady kart (`flowRef?.fitView()`) są poprawne. To samo dotyczy `layout()`.

## Pliki zmienione przez weryfikatora

- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MFlowHandle.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MFlowNode.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MGantt.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MResourceTimeline.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MFloorPlan.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MFloorPlanToolbar.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/content/components/MFloorPlanInspector.md`
- `/Users/smerechuk/Antigravity/wms/tools/m3ui-mcp/verification/c20-flow-gantt-draw-floor.md` (ten raport)
