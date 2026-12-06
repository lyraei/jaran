# Architektura: skrót decyzji

Pełny, aktualizowany dokument: „Jaran: architektura strony biura detektywistycznego” (Claude Doc):
https://claude.ai/artifact/8VVYpFz3Qh5Jjex5atLmGV

Stan na 2026-12-06.

| Obszar | Decyzja |
| --- | --- |
| Zakres | Statyczna wizytówka + formularz kontaktowy + blog i aktualności. Bez panelu klienta. |
| Kod | Budowany od zera; stary kod strony jest ignorowany. Zachowane tylko polskie URL-e podstron (SEO). |
| Generator | Astro 7.4 (statyczny build) |
| CMS | Sanity (plan Free): autorzy nietechniczni, logowanie Google/e-mail, nielimitowane języki |
| Języki | PL (bez prefiksu), EN (`/en`), UK (`/uk`, w przełączniku „UA”) |
| Tłumaczenia | Szkic AI + korekta człowieka; na stronę trafia tylko status „Zweryfikowane”. Silnik AI do wyboru. |
| Hosting | Cloudflare Workers + static assets (Free), Deploy Hook Workers Builds wywoływany webhookiem z Sanity |
| Formularz | Worker (`/api/*`): honeypot + Turnstile + Resend, nic nie zapisuje, brak auto-maila do klienta |
| Analityka | Cloudflare Web Analytics (bez cookies) |

## Rozważane alternatywy

Git-based CMS (Sveltia/Decap, Keystatic) odrzucony, bo wymaga konta GitHub od autorów.
Storyblok Free ma tylko 2 języki (3 = plan Growth, 99 USD/mies.). DatoCMS Free ma limit 300 rekordów.
WordPress wygrywa tylko, jeśli biuro chce samo przestawiać układ stron i jest ktoś do comiesięcznych aktualizacji.
