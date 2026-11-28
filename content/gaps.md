# Luki i ograniczenia `@m3ui-vue/m3ui-vue` 1.6.0

Czego biblioteka `@m3ui-vue/m3ui-vue` 1.6.0 (i moduł `@m3ui-vue/nuxt` 0.5.0) nie dostarcza bezpośrednio albo realizuje inaczej niż ogólne oczekiwania aplikacji Vue 3 / Nuxt i specyfikacji Material Design 3, oraz sprawdzone obejścia. Luki wynikają z kodu źródłowego pakietu.

## Najważniejsze ograniczenia praktyczne

1. [Atrybuty pola tekstowego](#input-attributes): `inputmode`, `enterkeyhint`, `maxlength`, `pattern`, `aria-label` trafiają na zewnętrzny `div` zamiast `<input>`.
2. [Brak koloru ostrzeżenia](#warning-color): motyw nie definiuje roli `warning` (`MAlert` typu `warning` używa `tertiary-container`).
3. [Walidacja formularzy](#form-validation): brak wbudowanego kontenera formularza / wrappera pola łączącego schematy (np. Zod) z wieloma kontrolkami.
4. [Tabela ze sterowanym stanem](#table-controlled-state): `MDataTable` ma stan sortowania, widoczności kolumn i rozwijania w środku — bez pełnego `v-model:*`.
5. [Cele dotyku i rozmiary](#touch-targets): przyciski mają stopnie 32, 40, 56 px (`sm` = 40 px < 44/48 px).
6. [Czcionka ikon](#icon-font): ikony Material Symbols ładują się domyślnie z Google Fonts; tryb offline lub restrykcyjny CSP wymaga własnej czcionki (`material-symbols`).

<a id="input-attributes"></a>
## Atrybuty pola tekstowego nie trafiają do inputu

`MTextField` składa się z zewnętrznego `div` i wewnętrznego `<input>` (albo `<textarea>`). Atrybuty przekazane przy użyciu (`inputmode`, `enterkeyhint`, `autocapitalize`, `autocorrect`, `spellcheck`, `pattern`, `min`, `max`, `step`, `maxlength`, `aria-label`) lądują na zewnętrznym `div`, bo komponent nie wyłącza `inheritAttrs` i nie rozdziela ich. Do `<input>` trafiają tylko `type`, `autocomplete`, `disabled`, `required` i wartość. Nie ma też propu `placeholder`: wewnątrz stoi pojedyncza spacja potrzebna pływającej etykiecie, a `label` jest wymagany. `MNumberField` ma ten sam układ (`min`, `max` i `step` są propami, reszta atrybutów nie przechodzi). (source: pkg:src/components/MTextField.vue:165-205)

Obejście: pole udostępnia `inputEl` (element `<input>` lub `<textarea>`), więc atrybuty można nadać po zamontowaniu (`onMounted` + `watch` na `inputEl`) w lekkim wrapperze aplikacyjnym, który przekazuje `inputmode`, `enterkeyhint`, `maxlength` i `aria-label` na `inputEl`. Limity długości należy też egzekwować w walidacji. (inferred from source: pkg:src/components/MTextField.vue:150-165)

<a id="warning-color"></a>
<a id="warning-color-role"></a>
## Brak koloru ostrzeżenia

Motyw ma role `primary`, `secondary`, `tertiary`, `error`, `success` i powierzchnie; roli `warning` brak. `MAlert` typu `warning` używa kontenera `tertiary`, więc na większości palet nie jest bursztynowy. `MSnackbar` ma ostrzeżenie zapisane kolorami szesnastkowymi w kodzie. `MChip` przyjmuje tony `neutral`, `primary`, `success`, `error`, `tertiary` i `secondary`; własny kolor dostaje po doklejeniu kanału alfa do napisu (`tone` plus `22`), więc musi być literalnym kolorem CSS, a `var(--x)` psuje tło. `MButton` pozwala na dowolny kolor CSS, ale nadpisuje nim tylko `--color-primary` tego przycisku. (source: pkg:src/components/MAlert.vue:45-50; pkg:src/components/MSnackbar.vue:70-77; pkg:src/components/MChip.vue:69-75; pkg:src/components/MButton.vue:79-87)

Obejście: własne tokeny `--color-warning`, `--color-on-warning`, `--color-warning-container`, `--color-on-warning-container` w głównym pliku CSS (w `@theme`, z nadpisaniem w `.dark`), dzięki czemu działają klasy `bg-warning-container` i `text-on-warning-container`.

<a id="form-validation"></a>
## Walidacja formularzy

Każde pole tekstowe M3UI ma własne `label`, `hint`, `error` (znacznik) i `errorLabel` (tekst), ale biblioteka nie dostarcza kontenera formularza łączącego walidację schematową (np. Zod/Valibot) z polami; `MCheckbox`, `MSwitch` i `MRadioGroup` nie mają ani `error`, ani `hint`. (inferred from source: pkg:src/components/MTextField.vue:165-168)

Obejście: własny composable (np. `useFormErrors`), który uruchamia schemat `safeParse`, zbiera pierwszy komunikat dla każdego pola i zwraca `{ error, errorLabel }`, wysyłany przez natywny `<form>` i `MButton type="submit"`. Zob. przepis `recipes/form-validation`.

<a id="table-controlled-state"></a>
## Tabela bez sterowanego stanu i bez renderowania komórek

`MTable` i `MDataTable` przyjmują kolumny `{ key, label, sortable, width, align }` i dane jako obiekty. Brakuje: `v-model:sorting` (sortowanie jest wewnętrzne albo po stronie serwera przez zdarzenie `fetch`), `v-model:column-visibility` (menu kolumn jest wbudowane przez `columnToggle`, bez zewnętrznego zapisu), `v-model:expanded` (rozwijanie jest wewnętrzne), klas wiersza, funkcji renderujących komórki (zamiast slotów `cell-<klucz>`), identyfikatora wiersza jako funkcji (jest nazwa pola `rowKey`) oraz podpisu tabeli (`caption`). Zaznaczanie działa jako `v-model` tablicy wierszy. (source: pkg:src/components/MDataTable.vue:549; pkg:src/components/MTable.vue:420)

Typ `TableColumn` (z `MTable`) nie jest eksportowany z głównego punktu wejścia — eksportowany jest `DataTableColumn`. (source: pkg:src/index.ts:306)

Obejście: dla tabel wymagających utrwalania stanu (ciasteczka/localStorage/URL) użyć `MDataTable` w trybie `serverSide` z obsługą `@fetch` oraz kontrolowaną widocznością kolumn (`hidden` na definicji kolumny), albo `MVirtualTable` / własnej tabeli opartej na `MTable`.

<a id="touch-targets"></a>
## Cele dotyku i rozmiary kontrolek

Stopnie przycisku to `xs` 32 px, `sm` 40 px, `md` 56 px, `lg` 96 px i `xl` 136 px (to samo dla `MIconButton`); domyślny `sm` ma 40 px, mniej niż minimum 44–48 px dla interfejsów dotykowych. Pola tekstowe mają stałe 56 px (`h-14`), bez zwartego rozmiaru do gęstych pasków filtrów. `MSelect`, `MCheckbox`, `MSwitch` i `MRadioGroup` nie mają propu `size`. (source: pkg:src/components/MButton.vue:39-45; pkg:src/components/MIconButton.vue:108-111; pkg:src/components/MTextField.vue:96)

Obejście: `size="md"` dla głównych akcji mobilnych/dotykowych; dla zwartych akcji minimum `min-h-11` (44 px) albo własny wrapper stylistyczny w aplikacji.

<a id="icon-font"></a>
## Czcionka ikon i polityka CSP

Ikony Material Symbols to czcionka: biblioteka dostarcza regułę CSS, ale nie plik czcionki. Domyślnie ładuje się ją z Google Fonts; tryb offline lub polityka CSP bez `fonts.gstatic.com` wymaga własnego hostowania pakietu `material-symbols` i `@import 'material-symbols/outlined.css'`. Nieznana nazwa ikony pokazuje się jako zwykły tekst. (source: pkg:README.md:36-60)

Obejście: samodzielnie hostowana czcionka (`material-symbols` lub moduł fontów), najlepiej z przyciętymi osiami (`wght`, `FILL`) dla mniejszego rozmiaru bundla.

<a id="avatar-image"></a>
## Avatar ze zdjęciem

`MAvatar` renderuje wyłącznie inicjały (z `name`) albo `fallback`; nie ma `src`, `alt` ani ikony. Obejście: okrągły kontener z `MIcon` dla ikon albo własny `<img>` w klasie awatara dla zdjęć. (source: pkg:src/components/MAvatar.vue:2-8)

<a id="avatar-group"></a>
## Grupa awatarów

Brak gotowej grupy nakładających się awatarów z limitem `max` i licznikiem `+N`. Obejście: `MStack` w rzędzie z ujemnym odstępem i własnym licznikiem końcowym.

<a id="collapsible"></a>
## Zwijany blok bez nagłówka

`MExpansionPanel` ma własny, wymagany nagłówek (`title`). Obejście: własny przycisk wyzwalacza z `aria-expanded` oraz `v-if` + `<Transition>` (lub `MTransition`). (source: pkg:src/components/MExpansionPanel.vue:2-20)

<a id="pagination-pages"></a>
## Paginacja z numerami stron

`MPagination` pokazuje tylko „wstecz” i „dalej” z zakresem („1–10 z 25”), bez listy numerów stron. Obejście: własny pasek oparty na `MButtonGroup` lub `MSegmentedButton`. (source: pkg:src/components/MPagination.vue:13-20)

<a id="polish-locale"></a>
## Brak polskiej lokalizacji

Gotowe lokalizacje w pakiecie: `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko` (angielski jest domyślny). Polskiej brak: przekaż własny obiekt `Partial<M3Locale>` do `createM3UI({ locale })` w Vue lub `m3ui: { locale }` w Nuxt (typ ma 545 kluczy; zob. `get_locale_keys` i przepis `recipes/polish-locale`). (source: pkg:src/composables/useLocale.ts:1213-1222)

<a id="toast-details"></a>
## Powiadomienia: tytuł i opis, limit, stos

`useToast` przyjmuje pojedynczy tekst (`message`), bez pary `title` + `description` i bez wbudowanego limitu jednocześnie wyświetlanych powiadomień; pozycja (`position`) jest wspólna dla całej aplikacji. Obejście: własny helper łączący tytuł/opis oraz limitujący liczbę aktywnych toastów przez `dismiss`. (source: pkg:src/composables/useToast.ts:4-20)

<a id="overlay-programmatic"></a>
## Okna otwierane z kodu

`MConfirmDialog` jest komponentem sterowanym przez `v-model` i zdarzenie `@confirm`, bez programowego menedżera obietnic. Obejście: jeden host (`ConfirmHost`) w layoucie aplikacji + singletonowy composable `useConfirm()` zwracający `Promise<boolean>`. (source: pkg:src/components/MConfirmDialog.vue:1-60)

<a id="shortcuts-sequences"></a>
## Skróty z sekwencjami

`MHotkeys` obsługuje kombinacje klawiszy (`mod+k`, `shift+/`) z pominięciem pól tekstowych dla pojedynczych znaków, ale nie obsługuje dwuklawiszowych sekwencji (`g` potem `n`). Obejście: pojedyncze kombinacje albo mała maszyna stanów na `keydown` dla sekwencji. (source: pkg:src/components/MHotkeys.vue:47-84)

<a id="scoped-theme"></a>
## Motyw ograniczony do fragmentu aplikacji

M3UI definiuje jeden globalny zestaw tokenów CSS (plus `MScheme` do kolorów poddrzewa). Gęste warianty paneli administracyjnych najprościej realizować klasą pomocniczą na kontenerze z nadpisaniem zmiennych rozmiaru/zaokrągleń albo własnymi lekkimi wrapperami komponentów.

<a id="choice-cards"></a>
## Karty wyboru, opisy i grupy zaznaczeń

`MRadioGroup` przyjmuje opcje `{ label, value, disabled }` bez opisu; `MCheckbox` i `MSwitch` nie mają propu `description`. Obejście: pojedyncze `MRadio` / `MCheckbox` wewnątrz klikalnego `MCard variant="outlined"` lub `MList` z `selectable` i opisem w `MListItem`. (source: pkg:src/components/MRadioGroup.vue:9-20)

<a id="resizable-sidebar"></a>
## Zmienna szerokość panelu bocznego

`MAppLayout` i `MNavigationDrawer` wspierają stan zwinięcia (`collapsed`, `width`), ale nie przeciąganie szerokości paska bocznego myszą. Przeciągany podział zapewnia `MSplitter` dla dwóch sąsiednich paneli. (source: pkg:src/components/MAppLayout.vue:1-30)

<a id="link-component"></a>
## Komponent linku

Nie ma osobnego komponentu `MLink` (routing przez prop `to` działa na przyciskach, elementach listy i menu); dla linków w treści używaj `<RouterLink>` (Vue Router) lub `<NuxtLink>` (Nuxt) ze swoimi klasami typografii. (source: pkg:src/components/MButton.vue:73)

<a id="color-mode-resolved"></a>
## Wynikowy tryb kolorów

`useTheme()` (w Nuxt `useM3Theme()`) udostępnia `theme` (`'light' | 'dark' | 'system'`) i `cycle()`, a wynikowy motyw aplikuje jako klasę `dark` na `<html>`. Gdy logika w JS potrzebuje rozstrzygnąć `'system'`, sprawdź `document.documentElement.classList.contains('dark')` po montażu lub `matchMedia('(prefers-color-scheme: dark)')`. (source: pkg:src/composables/useTheme.ts:21-30)

<a id="app-config-icons"></a>
## Globalna konfiguracja ikon i wskaźników ładowania

Nie ma globalnego obiektu mapującego nazwy ikon/klas jak `app.config.ts`: motywy opierają się na zmiennych CSS oraz `useColorPalette()`, a wskaźnik ładowania to `MSpinner` lub `MLoadingIndicator`. (inferred from source: pkg:src/plugin.ts:124-140)

## Mniejsze różnice

- `MTextField` zawsze pracuje na tekście; do liczb używaj `MNumberField`, a do dat i czasu `MDatePicker` / `MTimePicker`.
- `MTabs` ma podkreślenie; dla zakładek segmentowych użyj `MSegmentedButton` lub chipów filtrujących.
- `MTooltip` w wariancie `rich` obsługuje rozbudowaną treść z `MKbd`; na dotyku otwiera się długim naciśnięciem (lub w ogóle nie jest wymagany przy jawnych etykietach).
- `MChart` korzysta z `chart.js` i `vue-chartjs`.

# Luki względem zasad M3 i M3 Expressive

Poniższe wpisy są wskazywane przez karty zasad w `foundations/` i `expressive/` (pole `gap`). Dotyczą mechanizmów, których biblioteka nie realizuje albo realizuje częściowo w wersji 1.6.0.

<a id="app-motion-scheme"></a>
## Schemat ruchu dla całej aplikacji

M3 Expressive proponuje wybór jednego schematu ruchu (ekspresyjny ze sprężyną lub standardowy, spokojniejszy) dla całego produktu. M3UI eksportuje gotowe parametry sprężyn (`motionSprings.standard` i `motionSprings.expressive`, osobno dla ruchu przestrzennego i efektów), ale każdy komponent wybiera własny zestaw; nie ma opcji w `createM3UI` ani w module Nuxt przełączającej schemat globalnie. Obejście: we własnych komponentach używać `useSpring` i `motionSprings` z jednej stałej aplikacyjnej. (source: pkg:src/composables/motion.ts:14-20)

<a id="reduced-motion-springs"></a>
## Ograniczony ruch (prefers-reduced-motion)

Obsługa ustawienia „zredukuj ruch” jest częściowa: pomocnik `prefersReducedMotion` w animacjach sprężynowych i reguły w `theme.css` istnieją, a część komponentów (`MTabs`, `MProgressBar`, `MSpinner`, `MLoadingIndicator`, `MListDetail`) ma własne zasady. Brak jednej globalnej opcji wymuszającej redukcję ruchu niezależnie od systemu; warto ręcznie testować ekrany z animacjami (np. konfetti, morfing kształtów) przy włączonym `prefers-reduced-motion`. (source: pkg:src/composables/_springAnimation.ts:73-74; pkg:src/styles/theme.css:432)

<a id="brand-typeface-token"></a>
## Osobna czcionka marki dla nagłówków

M3 pozwala użyć czcionki marki dla stylów display i headline, a prostej czcionki dla title, body i label. M3UI ma jeden token tekstu (`--font-sans`, domyślnie Roboto) i drugi dla kodu (`--font-mono`). Obejście: nadpisać `--font-sans` lub przypisać osobną klasę czcionki nagłówkowej do `MText` / `MTopAppBar`. (source: pkg:README.md:62-75)

<a id="mtext-emphasized-variant"></a>
## Warianty emphasized w MText

Tokeny `*-emphasized` istnieją jako klasy (`text-title-large-emphasized` i pozostałe, razem 15), ale `MText` przyjmuje tylko 15 podstawowych wariantów (`display-large` do `label-small`) i prop `weight`. Obejście: użyć bezpośrednio klasy tokenu na elemencie HTML lub `MText` z `weight="bold"` / `"medium"`. (source: pkg:src/components/MText.vue:9-14)

<a id="dialog-focus-management"></a>
## Fokus w oknach modalnych

`MDialog` ustawia `role="dialog"`, `aria-modal`, zamyka się klawiszem Escape (tylko najwyższe okno), blokuje przewijanie i ma tło przyciemniające, ale z kodu nie wynika automatyczne przeniesienie fokusu do okna, focus trap ani przywrócenie fokusu na wyzwalacz (inferred from source: pkg:src/components/MDialog.vue:156-157). Obejście: po otwarciu przenieść fokus na pierwszy element lub tytuł (`nextTick` + `focus()`), a po zamknięciu przywrócić go na element otwierający.

<a id="focus-ring-variants"></a>
## Wskaźnik fokusa

Dyrektywa `v-focus-ring` rysuje obrys 3 px w kolorze `secondary` przy fokusie z klawiatury, z opcjami `inset`, `within`, `color` i `disabled`; 59 plików komponentów biblioteki używa własnych reguł `focus-visible`, więc wygląd obrysu może się różnić. Obejście: na własnych elementach interaktywnych stosować `v-focus-ring`, a kolor ujednolicić zmienną `--m3-focus-ring-color`. (source: pkg:src/styles/theme.css:392-400)

<a id="icon-button-width"></a>
## Szerokość przycisku ikonowego

M3 Expressive definiuje wąski, domyślny i szeroki przycisk ikonowy. `MIconButton` ma pięć rozmiarów (32, 40, 56, 96 i 136 px) i kształt, ale zawsze zachowuje równą wysokość i szerokość. Obejście: użyć `MButton` z samą ikoną (`icon`) i klasami szerokości, gdy potrzebny jest wydłużony przycisk ikonowy. (source: pkg:src/components/MIconButton.vue:108-111)

<a id="touch-target-48"></a>
## Cel dotyku 48 px

M3 wymaga celu dotyku co najmniej 48 px. Przyciski `xs` (32 px) i `sm` (40 px) są mniejsze i nie dodają niewidocznego dopełnienia. Obejście: `size="md"` dla głównych działań dotykowych albo klasy `min-h-12 min-w-12` (lub minimum `44 px` = `min-h-11 min-w-11` przy zwartym UI); zob. też [Cele dotyku i rozmiary](#touch-targets). (source: pkg:src/components/MButton.vue:39-45)

<a id="locale-pl-and-plurals"></a>
## Polska lokalizacja i liczba mnoga

Poza brakiem wbudowanego presetu `pl` (zob. [Brak polskiej lokalizacji](#polish-locale)), szablony tekstów używają prostych zmiennych `{count}`, `{from}`, `{to}`, `{total}`, `{page}`, `{pages}` bez reguł odmiany liczby mnogiej. Obejście: w polskiej lokalizacji stosować neutralne etykiety bez odmiany („Zamówienia: 5”, „Strona 2 z 4”) i własną funkcję odmiany w tekstach aplikacji. (inferred from source: pkg:src/composables/useLocale.ts:213-215)

<a id="rtl-coverage"></a>
## Pisanie od prawej do lewej

Lustrzane odbicie układu RTL jest obsłużone tylko w części komponentów (m.in. `MListDetail`, `MRating`, `MCarousel`, `MGantt`, `MScrollable`, `MSwipeToDismiss`); brak globalnego przełącznika kierunku w `createM3UI`. (inferred from source: pkg:src/components/MListDetail.vue:1-40)

<a id="micon-axes"></a>
## Osie czcionki ikon

Czcionka Material Symbols ma osie wagi, wypełnienia, stopnia i rozmiaru optycznego. `MIcon` udostępnia tylko `size` i `filled`. Obejście: ustawić `font-variation-settings` na własnej klasie CSS lub rozszerzyć regułę `.material-symbols-outlined`. (source: pkg:src/components/MIcon.vue:1-20)

<a id="state-layer-opacity-drift"></a>
## Spójność warstw stanu

Dyrektywa `v-state-layer` stosuje standardowe przezroczystości M3 (hover 8%, focus/press 10%, drag 16%), podczas gdy poszczególne komponenty biblioteki używają niekiedy różnych modyfikatorów (`/4`, `/8`, `/12`, `/20`). Na własnych elementach interaktywnych używaj `v-state-layer`. (source: pkg:src/styles/theme.css:375-390)

<a id="static-color-harmonization"></a>
## Kolory stałe nie są dopasowywane do palety

W M3UI rozszerzenie `success` nie jest generowane z ziarna (`generateScheme`) ani harmonizowane z paletą; roli `warning` brak (zob. [Brak koloru ostrzeżenia](#warning-color)). Własne kolory statusów zdefiniuj w CSS i zweryfikuj ich kontrast w trybie jasnym oraz ciemnym. (source: pkg:src/styles/theme.css:49-52)
