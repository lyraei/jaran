# JARAN: strona biura detektywistycznego

Ten plik czytają wszystkie sesje Claude Code: lokalnie w VS Code i w projekcie „Jaran” w aplikacji Claude (wątki tam pracują na klonie z GitHuba). Wspólne źródło prawdy to repo `lyraei/jaran` i pliki w nim, nie pamięć czatu. Ustalenia, które mają przetrwać, zapisuj tutaj albo w `docs/`.

## Język i styl

- Rozmowa, komentarze w kodzie, commity i opisy PR po polsku. Identyfikatory w kodzie po angielsku.
- Użytkownik pisze luźno; odpowiadaj konkretnie, bez lania wody.

## Stack

| Katalog | Co | Technologia |
| --- | --- | --- |
| `web/` | Strona publiczna (statyczny build) + formularz `/api/kontakt` | Astro 7.4, Cloudflare Workers + static assets (`web/worker/`, `web/wrangler.jsonc`) |
| `studio/` | Panel CMS dla biura | Sanity Studio 6.27 (plan Free), `@sanity/document-internationalization` |
| `docs/` | Decyzje architektury (`ARCHITEKTURA.md`) | – |

Pełny doc architektury: https://claude.ai/artifact/8VVYpFz3Qh5Jjex5atLmGV
Przewodnik wdrożenia (Cloudflare): https://claude.ai/artifact/G5odphLe7NsBwLASMcrd85
Hosting: Cloudflare Workers + static assets (port z Pages 2026-12-06). Worker obsługuje tylko `/api/*` (`run_worker_first`), resztę serwuje Cloudflare z `dist/`. `_headers` działa tylko dla plików statycznych, nie dla odpowiedzi Workera.

## Komendy

```bash
cd web && npm install
npm run dev        # http://localhost:4321, bez SANITY_PROJECT_ID dane z src/fixtures
npm run build      # statyczny build do dist/
npm run check      # astro check (typy); uruchom przed commitem
npx wrangler dev   # strona z dist/ + /api/kontakt, http://localhost:8787 (wymaga .dev.vars i wcześniejszego build)

cd studio && npm install
SANITY_STUDIO_PROJECT_ID=<id> npm run dev   # http://localhost:3333
```

Brak testów i lintera; minimum przed commitem to `npm run check` i `npm run build` w `web/`.

## Konwencje

- **i18n:** PL bez prefiksu, EN pod `/en`, UK pod `/uk` (w przełączniku etykieta „UA”). Konfiguracja w `web/src/i18n/` (`config.ts`, `routes.ts`, `ui.ts`, `services.ts`). Każdy nowy tekst UI dodajesz we wszystkich trzech językach; EN/UK oznacz jako szkic do korekty, jeśli jest maszynowy.
- **Slugi stron stałych są w kodzie** (`web/src/i18n/routes.ts`), celowo nie w CMS. Polskie slugi usług (`/detektyw`, `/windykacja`, `/informacja-gospodarcza`, `/ochrona-biznesu`, `/cennik`, `/kontakt`) to stare URL-e z pozycjami w Google: **nie zmieniać**. Ukraińskie slugi: transliteracja łacińska KMU 2010.
- Wpisy: `/blog/<slug>`, `/aktualnosci/<slug>` (EN `/en/blog`, `/en/news`; UK `/uk/blog`, `/uk/novyny`).
- Tłumaczenia z CMS trafiają na stronę tylko ze statusem „Zweryfikowane przez człowieka”; nowe startują jako „Szkic AI”.
- Stary kod strony (Astro 1.x, repo `jaran_v0.5`, `Jaran-website`) ignorujemy całkowicie. Nie kopiuj z niego, nie odwołuj się.
- Pułapki: `getStaticPaths` w Astro jest hoistowane, helpery muszą być w jego środku. `@sanity/icons` v5 wymaga importów ścieżkowych (`@sanity/icons/Cog`).

## Poufność (biuro detektywistyczne)

- Formularz niczego nie zapisuje, nie loguje treści pól i nie wysyła auto-maila do osoby piszącej. Zachowaj to przy każdej zmianie `web/worker/kontakt.ts`.
- Bez cookies i trackerów; analityka tylko Cloudflare Web Analytics.
- Nie commituj sekretów: `.env`, `.dev.vars`, `.claude/settings.local.json`. Wzory są w `*.example`. Klucze (Turnstile, Resend, Sanity) żyją w Cloudflare i lokalnych plikach poza gitem.

## Git i współpraca z wątkami w aplikacji

- Repo `lyraei/jaran` jest w formacie SHA-1 (od 2026-12-06; poprzednia wersja SHA-256 leży w `lyraei/jaran-sha256-old`, bo Cloudflare nie klonował SHA-256). Nie twórz repo SHA-256.
- Przed pracą: `git pull --ff-only` na `main` (wątki w aplikacji mogły coś wypchnąć lub zmergować).
- Większe zmiany na branchu i przez PR do `main`; wątki z aplikacji używają branchy `claude/...`. Nie pushuj na cudzy branch `claude/...` bez potrzeby, nie rób force-push na `main`.
- Commit i push dopiero, gdy użytkownik o to poprosi.
- Nie zakładaj kont i nie zmieniaj DNS za użytkownika.

## Otwarte sprawy

Branding (kolory, font z cyrylicą, logo, `public/og.png`), treści `[Placeholder]`, korekta EN/UK, dane firmy i numer licencji, polityka prywatności, silnik tłumaczeń AI w Studio, decyzja Pages vs Workers. Szczegóły w `README.md`, sekcja „Do zrobienia przed startem”.
