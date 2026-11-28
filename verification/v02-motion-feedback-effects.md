# Weryfikacja partii v02-motion-feedback-effects (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Partia obejmuje 19 wartości z `api.json`, opisanych w 13 plikach (grupowanie przez `covers`, zgodnie z PLAN.md 6.2):
`useSpring`, `motionSprings` (+ `motionEasings`, `motionDurations`, `cubicBezier`), `useToast`, `useNotification`, `usePageProgress`,
`useDebounce`, `useAutoGrow`, `useFieldBg`, `useScrollReveal`, `useContainerTransform`, `useConfetti` (+ `fireConfetti`),
`useFireworks` (+ `launchFireworks`), `useReactions` (+ `fireReaction`). Brakujących kart: 0 (wszystkie 19 nazw jest w `name` albo w `covers`).

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| useSpring | 38 | 1 | 2,6% |
| motionSprings (+3 w `covers`) | 36 | 1 | 2,8% |
| useToast | 40 | 0 | 0% |
| useNotification | 34 | 1 | 2,9% |
| usePageProgress | 32 | 0 | 0% |
| useDebounce | 28 | 0 | 0% |
| useAutoGrow | 32 | 0 | 0% |
| useFieldBg | 30 | 0 | 0% |
| useScrollReveal | 36 | 1 | 2,8% |
| useContainerTransform | 40 | 2 | 5,0% |
| useConfetti (+ `fireConfetti`) | 38 | 0 | 0% |
| useFireworks (+ `launchFireworks`) | 34 | 1 | 2,9% |
| useReactions (+ `fireReaction`) | 30 | 1 | 3,3% |
| **Razem** | **448** | **8** | **1,8%** |

Każda karta miała sprawdzone znacznie więcej niż 20% twierdzeń (praktycznie wszystkie propy, zdarzenia, sloty, wartości domyślne i unie,
wartości liczbowe stałych, odnośniki `plik:wiersz`, nazwy auto-importu Nuxt, wpisy CHANGELOG, testy i klucze lokalizacji). Wynik partii jest
poniżej progu 3%, wszystkie błędy drobne i poprawione na miejscu (`fixedInPlace`). Odsetki pojedynczych kart powyżej 3% wynikają z małej
próby (1 do 2 błędów na 30 do 40 twierdzeń) i nie wymagają przepisania kart. Liczby to zliczenie ręczne: jedno twierdzenie = jedno zdanie,
punkt lub wiersz tabeli z jednym odnośnikiem do źródła; przykłady SFC liczone jako jedno twierdzenie na użyty prop/zdarzenie/slot/import.

## Co sprawdzono ze źródłami (skrót)

- Sygnatury i `entry` wszystkich 19 wartości z `dist/api.json` oraz eksporty w `src/index.ts` (wiersze 10-15, 44-46, 252): zgodne.
- `useSpring`: całość `_useSpring.ts` (podkroki 4 ms, limit kroku 1/30 s, siła i tłumienie, próg 0,05, `snap`, `onMounted`/`onUnmounted`),
  `motion.ts` (wszystkie 12 specyfikacji sprężyn, 10 krzywych, 16 czasów trwania, `cubicBezier`), `theme.css:91-118` (zmienne `--ease-*`,
  `--duration-*`), `motion.test.ts`, CHANGELOG 1.0.0 (wiersz 507): zgodne poza poprawkami niżej.
- `useToast` i `useNotification`: pełny kod obu composables i `MSnackbar.vue`, `MNotificationHost.vue` (domyślne czasy 4000/6000/3000,
  scalanie duplikatów, `update` z `loading:false`, `closable`, pozycje domyślne, `z-[300]`, `max-w-xs`/`max-w-sm`, kolory wariantów,
  `aria-label`), `hostLocale.test.ts`, `ssr.test.ts:178-188`, CHANGELOG 581, 1081, 1147, README modułu Nuxt (wiersze 80-81): zgodne poza poprawką niżej.
- `usePageProgress` i `MPageProgress`: wszystkie wartości (5, 90, 0,1, 200 ms), wykrywanie routera, `role`/`aria-hidden`, domyślne propy
  (`color`, `thickness`, `auto`, `position`), CHANGELOG 0.6.2: zgodne.
- `useDebounce`, `useAutoGrow`: kod, testy, użycie w `MTextField`, `MAutocomplete`, `MMultiAutocomplete` (prop `debounce`, zdarzenie
  `debounced`), `MTextField` (`multiline`, `autoGrow`, `rows`, `maxRows`): zgodne.
- `useFieldBg`: lista 25 klas, kolejność wykrywania, `MutationObserver`, `MTextField`, `MSelect`, `MPhoneInput:368`, `MCard:48-54, 139`,
  `theme.css:287`: zgodne.
- `useScrollReveal`: wszystkie opcje i wartości domyślne, offsety efektów, kaskada, `once`, `prefers-reduced-motion`, test z FakeIO,
  rejestracja `v-reveal` w `plugin.ts:128`: zgodne poza poprawką niżej.
- `useContainerTransform` i `MContainerTransform`: kontroler, `originElement`, `OPEN_MS`/`CLOSE_MS` (500/400), tryby, `closeOnBack`,
  stos Escape, `Teleport`, sloty `default` i `expanded`, `update:open`, testy (101-171, 262-279): zgodne poza poprawkami niżej.
- `useConfetti`, `useFireworks`, `useReactions` i wspólny `_effectCanvas.ts`: wszystkie opcje i wartości domyślne, `z-index 2147483000`,
  `aria-hidden`, `pointer-events: none`, kolory z ról motywu, rozpoznawanie źródła (`x`/`y` bez `from`), `Infinity`, zatrzymywanie,
  czasy życia, testy, CHANGELOG 1.1.3 i 1.2.2: zgodne poza poprawkami niżej.
- Nazwy auto-importu Nuxt (`useM3Spring`, `useM3Toast` itd.) z `@m3ui-vue/nuxt/dist/module.mjs:62-64` (reguła `use[A-Z]`, prefiks `M3`; `motionSprings`,
  `fireConfetti`, `launchFireworks`, `fireReaction` nie są auto-importowane): zgodne.
- Propy używanych w przykładach komponentów (`MButton` `variant`/`size`/`icon`, `MTextField` `variant`/`fieldBg`/`rows`/`maxRows`, `MCard` `title`/`subtitle`/`clickable`,
  `MStatCard` `title`/`value`, `MIconButton` `icon`/`label`, `MSwitch` `label`, `MPageProgress`, `MContainerTransform` wszystkie propy i sloty): istnieją w `api.json`.
- Nic nie skopiowano z `m3ui-vue-docs`: automatyczne porównanie wierszy kodu ≥ 45 znaków z `.cache/m3ui-vue-docs` dało wyłącznie trywialne
  idiomy (importy, `onBeforeUnmount(...)`), przykłady są własne.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | motionSprings | „Library components use the Standard scheme for their own springs" | `MToolbar` używa `motionSprings.expressive.fastSpatial` (`MToolbar.vue:129`) | Zdanie przepisane z wyjątkiem i odnośnikami |
| 2 | useSpring | pętla czyta `target()` co klatkę: `_useSpring.ts:30-33` | wiersze 31-34 | Numery wierszy |
| 3 | useNotification | `z-[300]` w `MNotificationHost.vue:25-46; 54; 67` | `z-[300]` jest w wierszu 14 | Dodany wiersz 14 do odnośników |
| 4 | useScrollReveal | ref z tablicą w teście: `useScrollReveal.test.ts:32-43` | funkcja `list()` jest w wierszach 36-45 | Numery wierszy |
| 5 | useContainerTransform | slot `default` i `open()`: `MContainerTransform.vue:75-78` | `openFromSlot` i `anchorElement` są w wierszach 65-66 | Numery wierszy |
| 6 | useContainerTransform | „jeden kontroler na jeden `MContainerTransform`": `:75-76` | `own` i `ctl` są w wierszach 55-56 (i `mode` w 28-33, nie 30-36) | Numery wierszy |
| 7 | useFireworks | „a burst lasts about 2-2.6 s" | klasyczny 2-2,6 s, kształtowy `1.9 * (0.85..1.15)` = 1,6-2,2 s (`useFireworks.ts:149`) | Podano oba zakresy |
| 8 | useReactions | „duration, distance and sway vary by about 10-20 %" | czas ±10%, dystans ±20%, kołysanie ±30% (`useReactions.ts:94, 102-103`) | Podano trzy wartości |

## Uwagi bez błędu (nie wymagały zmian)

- `useToast`: opis `MSnackbar` w kodzie („mounted the first time `useToast()` is called") rozchodzi się z kodem (host powstaje w `show()`): karta
  to sama zauważa i wybiera kod. Wpis do `conflicts.md` jest u A5/lidera.
- `useContainerTransform`: „closing ... returns focus to it" jest uproszczeniem: fokus wraca, gdy był w panelu albo na `body`
  (`MContainerTransform.vue:201`). Treść komponentu mówi to samo ogólniej, więc bez poprawki.
- `useScrollReveal`: „`scheme: 'expressive'` gives the bouncier springs" dotyczy sprężyn przestrzennych; efektowe (opacity) są w obu schematach
  takie same: karta `motionSprings` to wprost mówi.
- `useConfetti` / `useFireworks`: dokumentacja w kodzie wymienia „their containers" dla kolorów, ale lista ról (`ROLES`) ma tylko
  `primary-container` i `tertiary-container`; karty podają listę z kodu (poprawnie).

## Zgłoszenia

Brak nowych sprzeczności źródeł poza wymienionym wyżej komentarzem w `MSnackbar.vue` (kod wygrywa).
