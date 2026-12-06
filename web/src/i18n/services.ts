import type { Locale } from './config';
import type { ServiceKey } from './routes';

/** Nazwy usług w nawigacji i formularzu (krótkie, stałe). */
export const serviceNames: Record<ServiceKey, Record<Locale, string>> = {
  detektyw: { pl: 'Usługi detektywistyczne', en: 'Private investigation', uk: 'Детективні послуги' },
  windykacja: { pl: 'Windykacja', en: 'Debt collection', uk: 'Стягнення боргів' },
  'informacja-gospodarcza': { pl: 'Informacja gospodarcza', en: 'Business intelligence', uk: 'Ділова інформація' },
  'ochrona-biznesu': { pl: 'Ochrona biznesu', en: 'Business protection', uk: 'Захист бізнесу' },
};
