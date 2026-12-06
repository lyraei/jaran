# JARAN: strona biura detektywistycznego

Nowa strona budowana od zera. Dwa katalogi:

| Katalog | Co to | Technologia |
| --- | --- | --- |
| `web/` | Strona publiczna (statyczna) + formularz kontaktowy | Astro 7.4, Cloudflare Workers + static assets |
| `studio/` | Panel edycji treści dla biura | Sanity Studio 6.27 (plan Free) |

Architektura i decyzje: dokument „Jaran: architektura strony biura detektywistycznego”.

## Języki i adresy

Polski bez prefiksu, angielski pod `/en`, ukraiński pod `/uk` (w przełączniku etykieta „UA”).
Adresy stron stałych są w kodzie (`web/src/i18n/routes.ts`), żeby autor w CMS nie zmienił przypadkiem URL-a.
Wpisy: `/blog/<slug>` i `/aktualnosci/<slug>` (EN: `/en/blog`, `/en/news`; UK: `/uk/blog`, `/uk/novyny`).

Na stronę trafia wersja polska oraz tłumaczenia ze statusem „Zweryfikowane przez człowieka”.
Nowe tłumaczenie w Studio startuje jako „Szkic AI” i jest niewidoczne, dopóki ktoś go nie sprawdzi.

## Uruchomienie lokalne

```bash
cd web
npm install
npm run dev          # http://localhost:4321, dane przykładowe z src/fixtures
npm run build        # statyczny build do dist/
cp .dev.vars.example .dev.vars
npx wrangler dev             # strona z dist/ + /api/kontakt lokalnie (http://localhost:8787)
```

```bash
cd studio
npm install
SANITY_STUDIO_PROJECT_ID=<id> npm run dev   # http://localhost:3333
```

Bez `SANITY_PROJECT_ID` strona buduje się z danych przykładowych (`web/src/fixtures/index.ts`).

## Wdrożenie (jednorazowo)

1. **Sanity:** załóż projekt na sanity.io (plan Free), dataset `production`. Wpisz ID w `studio/.env` i w zmiennych Cloudflare. `npm run deploy` w `studio/` publikuje panel pod `jaran.sanity.studio`. Zaproś autorów (logowanie Google lub e-mail). Opcjonalnie wypełnij pusty dataset danymi przykładowymi: `npx sanity exec scripts/seed.ts --with-user-token` w `studio/` (niczego nie nadpisuje; EN/UK jako „Szkic AI”). Wcześniej wykonaj `npm install` w `web/`: skrypt czyta dane z `web/src/fixtures`, a `web/tsconfig.json` dziedziczy po paczce `astro`.
2. **Cloudflare Workers:** Workers & Pages > Create application > GitHub > `lyraei/jaran`. Nazwa Workera `jaran` (jak `name` w `web/wrangler.jsonc`), Advanced settings > Path `web`, build `npm run build`, deploy `npx wrangler deploy`.
   - Zmienne build (Settings > Build > Variables and secrets): `SANITY_PROJECT_ID`, `SANITY_DATASET`, `PUBLIC_TURNSTILE_SITE_KEY`.
   - Sekrety Workera (Settings > Variables and Secrets): `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`.
3. **Publikacja z CMS:** w Workerze (Settings > Builds > Deploy Hooks) utwórz Deploy Hook, w Sanity (API > Webhooks) dodaj webhook na ten URL dla typów `page`, `post`, `siteSettings`. Klik „Publikuj” przebudowuje stronę.
4. **Turnstile:** widget dla `jaran.com.pl` i `www.jaran.com.pl`, klucze jak wyżej.
5. **Resend:** zweryfikuj domenę wysyłkową (rekordy DKIM/SPF w DNS), adres nadawcy np. `formularz@jaran.com.pl`.
6. **DNS:** domena na Cloudflare, SPF/DKIM/DMARC dla poczty biura, 2FA na wszystkich kontach.

## Do zrobienia przed startem

- Kolory i font z brandingu: zmienne w `web/src/styles.css` (font musi mieć cyrylicę), logo w nagłówku, `public/og.png` (1200×630).
- Treści: wszystko oznaczone `[Placeholder]` to tekst do podmiany w CMS.
- Teksty interfejsu EN/UK w `web/src/i18n/ui.ts` i `web/src/i18n/services.ts` to szkic maszynowy: wymagają korekty native speakera.
- Ukraińskie slugi w `routes.ts`: do potwierdzenia przez osobę znającą ukraiński.
- Dane firmy (licencja, godziny) do weryfikacji przez biuro; numer licencji jest placeholderem.
- Polityka prywatności: tekst z prawnikiem biura.
- Silnik tłumaczeń AI w Studio (callback w `studio/sanity.config.ts`): do wyboru.

## Formularz kontaktowy

`web/worker/kontakt.ts` (routing w `web/worker/index.ts`, Worker dostaje tylko `/api/*`): walidacja, honeypot, Turnstile, wysyłka przez Resend na skrzynkę biura,
odpowiedź 303 na stronę z podziękowaniem w języku formularza. Nic nie jest zapisywane, w logach brak treści pól,
brak automatycznego maila do osoby piszącej (poufność). Działa bez JavaScriptu poza widgetem Turnstile.
