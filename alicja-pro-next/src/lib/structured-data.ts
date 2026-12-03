import { contact } from './contact'
import { homeSeo, profiles, SITE_URL, type Profile } from './site'

const personId = `${SITE_URL}/#alicja`
const websiteId = `${SITE_URL}/#website`

export const identityStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${SITE_URL}/`,
      name: 'Alicja.pro',
      inLanguage: 'pl',
      publisher: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: 'Alicja',
      alternateName: 'DJ Alicja',
      url: `${SITE_URL}/`,
      sameAs: [contact.instagram.split('?')[0], contact.linkedin, contact.github],
      hasOccupation: Object.values(profiles).map((profile) => ({
        '@type': 'Occupation',
        name: profile.occupation,
        alternateName: profile.alternateOccupation,
      })),
    },
  ],
}

export const homeStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${SITE_URL}/#webpage`,
  url: `${SITE_URL}/`,
  name: homeSeo.title,
  description: homeSeo.description,
  inLanguage: 'pl',
  isPartOf: { '@id': websiteId },
  about: { '@id': personId },
  hasPart: Object.values(profiles).map((profile) => ({
    '@type': 'WebPage',
    '@id': `${SITE_URL}${profile.path}#webpage`,
    url: `${SITE_URL}${profile.path}`,
    name: profile.serviceName,
  })),
}

export function profileStructuredData(kind: Profile) {
  const profile = profiles[kind]
  const url = `${SITE_URL}${profile.path}`
  const serviceId = `${url}#service`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: profile.title,
        description: profile.description,
        inLanguage: 'pl',
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
        mainEntity: { '@id': serviceId },
      },
      {
        '@type': 'Service',
        '@id': serviceId,
        url,
        name: profile.serviceName,
        description: profile.description,
        serviceType: profile.serviceType,
        areaServed: profile.areaServed,
        provider: { '@id': personId },
      },
    ],
  }
}
