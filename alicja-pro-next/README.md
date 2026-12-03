# Alicja.pro — aplikacja

Next.js, React, TypeScript i Tailwind CSS. Trzy widoki: `/`, `/alicjadj/` i `/umd/`.

## Uruchamianie

Zalecany Node.js 24 (wersja zapisana w `.nvmrc`; tę samą wersję wykorzystuje CI).
Polecenia uruchamiaj w katalogu `alicja-pro-next`.

```sh
npm ci
npm run dev
```

Serwer deweloperski: <http://localhost:3000>.

## Podgląd i publikacja eksportu statycznego

```sh
npm run build
npm start
```

`npm start` uruchamia lokalnie serwer `serve` dla gotowego katalogu `out`.
Jeżeli nie ma kompletnego eksportu, polecenie informuje o konieczności budowania.
Po zmianach w kodzie ponów `npm run build`. Inny adres/port można wybrać tak:

```sh
npm start -- --listen tcp://127.0.0.1:4000
```

Publikuj **zawartość `alicja-pro-next/out/`**. Nie publikuj starego `index.html`
z głównego katalogu repozytorium. Podstrony są eksportowane jako katalogi
z `index.html`, więc serwer statyczny nie potrzebuje przepisywania adresów na pliki `.html`.
Brakujące adresy mają zwracać 404 — podgląd nie używa przekierowania wszystkich żądań do strony głównej.
Eksport zawiera `CNAME` dla `alicja.pro` i `.nojekyll` dla hostingu GitHub Pages.

CI przygotowuje artefakt `alicja-pro-static` po przejściu kontroli.
Workflow sprawdza projekt i zapisuje artefakt; publikację oraz konfigurację domeny
należy podłączyć w wybranym hostingu. Adresy canonical zakładają domenę `https://alicja.pro`.

## Testy

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Playwright sam uruchamia `npm start` na `127.0.0.1:4173`, a po testach zamyka serwer.
Ten port musi być wolny. Testy sprawdzają **eksport produkcyjny**. Po zmianie kodu
aplikacji przed testami przebuduj `out`.

Jeżeli korzystasz z zainstalowanego Google Chrome, możesz pominąć pobieranie Chromium:

```sh
PLAYWRIGHT_CHANNEL=chrome npm test
```

`npm run test:report` otwiera raport. Po błędzie raport zawiera zrzut ekranu i ślad testu.
Testy obejmują nawigację, bezpośrednie wejścia i odświeżanie podstron, metadane,
linki kontaktowe, układ 320–1280 px, ograniczenie animacji i sterowanie mini-grą.
Osobne testy sprawdzają tempo symulacji i rysowanie płyt.

Workflow `.github/workflows/ci.yml` uruchamia lint, kontrolę typów, budowanie i testy
przy pushu oraz pull requeście. Można go też wywołać ręcznie w GitHub Actions.

## Treść i kontakt

- Adresy kontaktowe: `src/lib/contact.ts`.
- Wspólna sekcja kontaktu: `src/components/contact-links.tsx`.
- Metadane głównej strony: `src/app/layout.tsx`.
- Metadane DJ i QA: pliki `layout.tsx` w katalogach `src/app/alicjadj` i `src/app/umd`.
- Animacje: `src/lib/pixel-animation.ts` i `src/lib/pixel-record.ts`.

Na stronie głównej i DJ kontakt otwiera Instagram `@himynameisalicja` lub program
pocztowy z adresem `hello@alicja.pro`. Na stronie QA prowadzi do LinkedIna
`alicja-grz` i GitHuba `alicjagrz`. Strona nie przechowuje wiadomości i nie wymaga serwera formularzy.

Dokumentacja użytych rozwiązań: [eksport statyczny Next.js](https://nextjs.org/docs/app/guides/static-exports),
[serwer testowy Playwright](https://playwright.dev/docs/test-webserver),
[Playwright w CI](https://playwright.dev/docs/ci-intro).

## Widoczność w wyszukiwarkach i odpowiedziach AI

Każdy zawód ma osobną stronę, tytuł, opis, adres canonical i dane Schema.org `Service`:

- DJ: `/alicjadj/` — Warszawa, Polska i Europa; open format, house, disco i funk.
- QA: `/umd/` — testowanie oprogramowania i automatyzacja E2E; współpraca globalna, preferowana zdalna.

Dane `Person` łączą obie działalności z Alicją i podanymi profilami społecznościowymi.
Najważniejsze informacje są dostępne w HTML, także bez JavaScriptu. Na podstronach
pozostają krótkie etykiety zasięgu po angielsku oraz karty specjalizacji i kontaktu.
Rozbudowane akapity opisowe usunięto z widoku; opisy SEO są przechowywane w metadanych.

- Tytuły, opisy i zasięg: `src/lib/site.ts`.
- Dane strukturalne: `src/lib/structured-data.ts` i `src/components/json-ld.tsx`.
- Reguły dla robotów: `src/app/robots.ts` → `/robots.txt`.
- Mapa publicznych stron: `src/app/sitemap.ts` → `/sitemap.xml`.

Po publikacji eksportu warto zgłosić `https://alicja.pro/sitemap.xml` w Google Search Console.
Mapa pomaga odkrywać strony; nie gwarantuje indeksacji ani miejsca w wynikach.
SEO i dane strukturalne nie gwarantują również cytowania strony przez AI.
Aktualna konfiguracja `robots.txt` pozwala robotom odczytywać publiczne treści;
ewentualne blokady po stronie hostingu/CDN wymagają osobnego sprawdzenia.

Źródła: [Google — funkcje AI i Twoja witryna](https://developers.google.com/search/docs/appearance/ai-features),
[Google — tworzenie i zgłaszanie mapy witryny](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[Schema.org — Service](https://schema.org/Service).


## Dyke Lifter

Strona `/dykelifter` ma własny układ, metadane, treść i style w
`src/app/dykelifter/`. Wersja lokalna jest dostępna pod adresem
`http://localhost:3000/dykelifter` po uruchomieniu `npm run dev`.

Anton i Inter są ładowane lokalnie z plików WOFF pochodzących ze strony
referencyjnej. Pliki licencji SIL OFL znajdują się obok fontów.
Przyciski używają systemowego Arial i prowadzą do formularza Hevy Coach.
Testy tej podstrony można uruchomić po zbudowaniu eksportu poleceniem
`npm test -- tests/e2e/dykelifter.spec.ts`.
