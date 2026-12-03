# Przegląd projektu — 14.11.2026

Zakres: aplikacja Next.js w `alicja-pro-next`, trzy widoki (`/`, `/alicjadj`, `/umd`), rysowanie canvas, obsługa gry i konfiguracja uruchamiania. Poprawki bazują na zastanej wersji roboczej, w tym istniejących zmianach i nowych podstronach.

## Wprowadzone poprawki

- **Geometria sceny DJ:** głośniki mieszczą się w kadrze, gramofony i mikser są wycentrowane, talerze nie wychodzą ponad obudowy, a kontrolki miksera i ekrany nie nachodzą na siebie. Pola kliknięcia wyliczane są z tych samych wymiarów co rysunek.
- **Ostre piksele:** wspólna funkcja `src/lib/pixel-record.ts` obraca wzór etykiety w siatce pikseli. Usunięto obracanie całych prostokątów canvas, które tworzyło wygładzone krawędzie. Ramię gramofonu także jest rysowane w siatce.
- **Grafika DJ:** fala dźwięku pojawia się przy obu płytach; wcześniej ta sama fala była rysowana dwukrotnie po lewej stronie.
- **Animacje:** wspólny mechanizm `src/lib/pixel-animation.ts` utrzymuje krok symulacji 60 Hz, zatrzymuje rysowanie po ukryciu karty i respektuje `prefers-reduced-motion`. Gra uruchomiona świadomie przez użytkownika może działać także przy ograniczonych animacjach.
- **Wydajność gry:** nieruchoma płyta główna jest buforowana zamiast rysowana od nowa w każdej klatce. Odrodzenie błędów korzysta z czasu symulacji zamiast pozostawiania niezależnych timerów po opuszczeniu strony.
- **Sterowanie:** widoczny przycisk start/stop, strzałki i WASD, Escape oraz przyciski obsługiwane wskaźnikiem i klawiaturą. Skrót A+S+D nadal działa. Klawisze są czyszczone po utracie fokusu; spacja poza planszą zachowuje działanie przeglądarki i przycisków. Ruch po przekątnej ma tę samą prędkość co ruch w jednym kierunku.
- **Czytelność:** widoczne obramowanie fokusu, opisy grafik, lepszy kontrast instrukcji i stopki, wspólne style canvas i poprawne powiązanie zmiennej fontu z Tailwindem.

## Wdrożenie propozycji — 15.11.2026

1. **Eksport i podgląd produkcji:** `npm start` korzysta z serwera `serve`, a skrypt `prestart` sprawdza obecność gotowych stron. `trailingSlash: true` generuje `alicjadj/index.html` i `umd/index.html`. Podgląd obsługuje przekierowania do adresów z ukośnikiem i prawdziwe odpowiedzi 404. Eksport zawiera `CNAME` i `.nojekyll`. README wskazuje `alicja-pro-next/out/` jako katalog publikacji.
2. **Kontakt:** wspólny komponent na stronie głównej i DJ prowadzi do podanego Instagrama `@himynameisalicja` oraz `mailto:hello@alicja.pro`. Na stronie QA wyświetla LinkedIn `https://www.linkedin.com/in/alicja-grz/` i GitHub `https://github.com/alicjagrz`. Na stronie DJ zastępuje nieaktywny wpis bookings. Adresy są przechowywane w `src/lib/contact.ts`.
3. **Treść i metadane:** dodano krótkie opisy DJ i QA oparte na istniejących informacjach. Każda podstrona ma własny tytuł, opis, adres canonical oraz dane Open Graph i Twitter. Dodatkowe realizacje, projekty lub miksy wymagają rzeczywistych materiałów od właścicielki portfolio.
4. **Testy i CI:** dodano Playwright, 30 stałych testów oraz workflow `.github/workflows/ci.yml`. Workflow instaluje zależności na Node.js 24, uruchamia lint, kontrolę typów, build i testy gotowego eksportu. Zapisuje raport testów oraz artefakt `alicja-pro-static` zawierający `out/`, łącznie z `.nojekyll`.

Workflow jest przygotowany w repozytorium; jego uruchomienie w GitHub wymaga wypchnięcia zmian. Sam workflow nie publikuje strony. Faktyczny hosting i ustawienia domeny nie były zmieniane.

## Weryfikacja

- `npm run lint` — bez błędów i ostrzeżeń.
- `npm run typecheck` — poprawna kontrola typów i generowanie typów tras.
- `npm run build` — poprawna kompilacja i eksport wszystkich trzech widoków. Turbopack wymagał uruchomienia poza ograniczeniem środowiska blokującym tworzenie procesów i lokalnych portów.
- `PLAYWRIGHT_CHANNEL=chrome npm test` — 30 testów zakończonych powodzeniem na gotowym eksporcie statycznym.
- Kontrola w Chromium: wszystkie trzy widoki przy szerokościach 320, 375, 768 i 1280 px, bez poziomego przepełnienia, z zachowanymi proporcjami canvas i fontem pixel art.
- Testy przeglądarkowe: oba pola kliknięcia gramofonów, powrót na stronę główną, start gry, ruch i zdobycie punktu, czyszczenie klawiszy po utracie fokusu, Escape, uruchomienie przycisku spacją, reset wyniku, sterowanie wskaźnikiem oraz skrót A+S+D. Brak błędów wykonania w przeglądarce.
- Osobna kontrola mechanizmu animacji przy 30, 60, 120 i 144 Hz: porównywalny postęp symulacji, zatrzymywanie przy reduced motion i ukryciu karty oraz sprzątanie zasobów.
- Kontrola rysowania płyt: piksele pozostają w siatce i obrębie koła przy różnych kątach obrotu.

Przegląd nie obejmuje audytu zależności ani konfiguracji zewnętrznego hostingu. Dodano `serve` i `@playwright/test` z wersjami przypiętymi w `package.json` oraz zaktualizowano plik lock. Raporty generowane przez Playwright są wyłączone z Git i lintowania.

## SEO dla osobnych zawodów — 15.11.2026

- Osobne tytuły i opisy dla wyszukiwania DJ w Warszawie/Polsce/Europie oraz testerki oprogramowania / QA Engineer ze współpracą globalną, najchętniej zdalną.
- Krótkie etykiety zasięgu po angielsku oraz czytelny nagłówek QA zamiast samego skrótu UMD. Rozbudowane akapity opisowe usunięto z widoku zgodnie z późniejszą preferencją właścicielki.
- Dane JSON-LD `Person` i `WebSite` oraz osobne `WebPage` i `Service` dla obu zawodów. Dane o zasięgu i profilach społecznościowych pochodzą od właścicielki strony.
- Statyczne `robots.txt` i `sitemap.xml`, uwzględniające wyłącznie trzy właściwe adresy canonical.
- Testy sprawdzają również dane strukturalne i widoczne informacje bez JavaScriptu.

Zmiany przygotowują stronę do odczytu przez wyszukiwarki po publikacji. Nie stanowią gwarancji indeksacji, pozycji w wynikach ani rekomendacji AI.

Weryfikacja zmian SEO: lint, kontrola typów, eksport produkcyjny i 30 testów zakończonych powodzeniem; podstrony sprawdzone również wizualnie na telefonie.
