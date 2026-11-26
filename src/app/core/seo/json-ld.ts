import { CLINIC, DOCTOR, FAQ, SITE } from '../data/site-content';

type Json = Record<string, unknown>;

/** Remove chaves null/undefined/arrays vazios: campo sem dado real fica fora do schema. */
function clean<T extends Json>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

/**
 * Grafo JSON-LD (AGENTS.md §8). Sem AggregateRating/Review.
 * Campos sem dado real (endereço, geo, telefone, horário, especialidade) só
 * entram quando preenchidos em site-content.ts.
 */
export function buildJsonLd(abs: (path: string) => string): Json {
  const base = SITE.url || '';
  const clinicId = `${base}/#clinic`;
  const doctorId = `${base}/#physician`;
  const siteId = `${base}/#website`;

  const address = CLINIC.address
    ? clean({
        '@type': 'PostalAddress',
        streetAddress: [CLINIC.address.street, CLINIC.address.number, CLINIC.address.complement]
          .filter(Boolean)
          .join(', '),
        addressLocality: CLINIC.address.city,
        addressRegion: CLINIC.address.state,
        postalCode: CLINIC.address.postalCode,
        addressCountry: 'BR',
      })
    : null;

  const procedure = {
    '@type': 'MedicalProcedure',
    name: 'Blefaroplastia',
    alternateName: 'Cirurgia das pálpebras',
    procedureType: 'https://schema.org/SurgicalProcedure',
    bodyLocation: 'Pálpebras',
  };

  const clinic = clean({
    '@type': 'MedicalClinic',
    '@id': clinicId,
    name: CLINIC.name,
    slogan: SITE.slogan,
    url: SITE.url || null,
    logo: abs('/img/logo-gold.png'),
    image: abs(SITE.ogImage),
    medicalSpecialty: DOCTOR.specialty,
    address,
    geo: CLINIC.geo ? { '@type': 'GeoCoordinates', latitude: CLINIC.geo.lat, longitude: CLINIC.geo.lng } : null,
    telephone: CLINIC.phone,
    openingHours: CLINIC.openingHours.length ? CLINIC.openingHours.map((h) => h.schema) : null,
    hasMap: CLINIC.directionsUrl,
    sameAs: CLINIC.instagram ? [CLINIC.instagram.url] : null,
    areaServed: CLINIC.areaServed.map((name, i) => ({ '@type': i === 0 ? 'City' : 'AdministrativeArea', name })),
    availableService: procedure,
    employee: { '@id': doctorId },
  });

  const physician = clean({
    '@type': 'Physician',
    '@id': doctorId,
    name: DOCTOR.name.replace('Drª. ', ''),
    honorificPrefix: 'Drª.',
    jobTitle: 'Médica',
    medicalSpecialty: DOCTOR.specialty,
    identifier: [
      { '@type': 'PropertyValue', propertyID: 'CRM-BA', value: '35888' },
      { '@type': 'PropertyValue', propertyID: 'RQE', value: '29949' },
    ],
    image: abs('/img/dra-thassia-480.webp'),
    worksFor: { '@id': clinicId },
    address,
  });

  const faq = {
    '@type': 'FAQPage',
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const website = clean({
    '@type': 'WebSite',
    '@id': siteId,
    name: SITE.name,
    url: SITE.url || null,
    inLanguage: 'pt-BR',
    publisher: { '@id': clinicId },
  });

  return { '@context': 'https://schema.org', '@graph': [clinic, physician, faq, website] };
}
