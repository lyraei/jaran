/**
 * Formularz kontaktowy: POST /api/kontakt (wołane z worker/index.ts)
 *
 * Zasady:
 * - nic nie zapisujemy (brak bazy, brak KV),
 * - w logach nie ma treści pól, tylko kody błędów,
 * - brak automatycznego maila do osoby piszącej (poufność),
 * - odpowiedź to 303 na stronę z podziękowaniem / błędem w języku formularza.
 *
 * Zmienne (Cloudflare > Worker > Settings > Variables and Secrets, jako "Secret"):
 *   TURNSTILE_SECRET_KEY, RESEND_API_KEY, CONTACT_TO, CONTACT_FROM
 */

export interface Env {
  ASSETS: Fetcher;
  TURNSTILE_SECRET_KEY: string;
  RESEND_API_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
}

type Lang = 'pl' | 'en' | 'uk';

const RESULT_PATH: Record<Lang, { ok: string; error: string }> = {
  pl: { ok: '/kontakt/dziekujemy', error: '/kontakt/blad' },
  en: { ok: '/en/contact/thank-you', error: '/en/contact/error' },
  uk: { ok: '/uk/kontakty/diakuiemo', error: '/uk/kontakty/pomylka' },
};

const LIMITS = { name: 100, contact: 200, when: 200, category: 50, message: 2000 } as const;

const redirect = (request: Request, path: string) =>
  new Response(null, { status: 303, headers: { Location: new URL(path, request.url).toString(), 'Cache-Control': 'no-store' } });

const field = (form: FormData, name: keyof typeof LIMITS) => String(form.get(name) ?? '').trim().slice(0, LIMITS[name]);

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

/** Neutralny identyfikator zgłoszenia, np. 2026-12-06-1432-7f3a (czas UTC). */
function ticketId(now: Date): string {
  const iso = now.toISOString();
  const rand = crypto.getRandomValues(new Uint16Array(1))[0].toString(16).padStart(4, '0');
  return `${iso.slice(0, 10)}-${iso.slice(11, 13)}${iso.slice(14, 16)}-${rand}`;
}

export async function handleKontakt(request: Request, env: Env): Promise<Response> {
  let lang: Lang = 'pl';
  try {
    const form = await request.formData();
    const rawLang = String(form.get('lang') ?? 'pl');
    lang = rawLang === 'en' || rawLang === 'uk' ? rawLang : 'pl';
    const paths = RESULT_PATH[lang];

    // Honeypot: bot wypełnił ukryte pole. Udajemy sukces, nic nie wysyłamy.
    if (String(form.get('website') ?? '') !== '') return redirect(request, paths.ok);

    const name = field(form, 'name');
    const contact = field(form, 'contact');
    const message = field(form, 'message');
    if (!name || !contact || !message || form.get('ack') !== '1') {
      console.warn('kontakt: validation_failed');
      return redirect(request, paths.error);
    }

    const token = String(form.get('cf-turnstile-response') ?? '');
    const ip = request.headers.get('CF-Connecting-IP');
    if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, ip))) {
      console.warn('kontakt: turnstile_failed');
      return redirect(request, paths.error);
    }

    const id = ticketId(new Date());
    const text = [
      `Zgłoszenie: ${id}`,
      `Język formularza: ${lang.toUpperCase()}`,
      `Rodzaj sprawy: ${field(form, 'category') || '-'}`,
      '',
      `Imię / pseudonim: ${name}`,
      `Kontakt: ${contact}`,
      `Kiedy i jak kontaktować: ${field(form, 'when') || '-'}`,
      '',
      'Opis:',
      message,
    ].join('\n');

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        // Temat bez treści sprawy.
        subject: `Nowe zapytanie ${id}`,
        text,
        ...(isEmail ? { reply_to: contact } : {}),
      }),
    });
    if (!res.ok) {
      console.error(`kontakt: resend_failed status=${res.status}`);
      return redirect(request, paths.error);
    }
    return redirect(request, paths.ok);
  } catch {
    console.error('kontakt: unexpected_error');
    return redirect(request, RESULT_PATH[lang].error);
  }
}
