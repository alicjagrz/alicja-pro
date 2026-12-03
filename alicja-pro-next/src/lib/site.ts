export const SITE_URL = 'https://alicja.pro'

export const homeSeo = {
  title: 'Alicja — DJ i testerka oprogramowania | QA Engineer',
  description: 'Poznaj Alicję jako DJ open format w Warszawie, Polsce i Europie lub testerkę oprogramowania i QA Engineer, otwartą na zdalną współpracę na całym świecie.',
}

export const profiles = {
  dj: {
    path: '/alicjadj/',
    title: 'DJ Alicja — Warszawa, Polska i Europa | Open format',
    description: 'DJ open format: house, disco i funk. Warszawa, Polska i Europa. Rezerwacje przez Instagram @himynameisalicja lub e-mail hello@alicja.pro.',
    serviceName: 'DJ open format — Alicja',
    serviceType: 'DJ i oprawa muzyczna',
    occupation: 'DJ',
    alternateOccupation: ['Disc jockey', 'DJ open format'],
    scope: 'Warsaw · Poland · Europe',
    areaServed: [
      { '@type': 'City', name: 'Warszawa' },
      { '@type': 'Country', name: 'Polska' },
      { '@type': 'Continent', name: 'Europa' },
    ],
  },
  qa: {
    path: '/umd/',
    title: 'Alicja — Testerka oprogramowania | QA Engineer zdalnie',
    description: 'Testerka oprogramowania i QA Engineer: automatyzacja testów E2E w Playwright i TypeScript. Współpraca na całym świecie, najchętniej zdalna.',
    serviceName: 'Testowanie oprogramowania i automatyzacja testów — Alicja',
    serviceType: 'Testowanie oprogramowania i automatyzacja testów E2E',
    occupation: 'Testerka oprogramowania / QA Engineer',
    alternateOccupation: ['Software tester', 'Test automation engineer'],
    scope: 'Worldwide collaboration, preferably remote.',
    areaServed: 'Cały świat',
  },
} as const

export type Profile = keyof typeof profiles
