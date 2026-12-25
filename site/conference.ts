import type { Conference } from '../src/types.ts';

export const conference: Conference = {
  name: 'YOURMUN',
  year: '20XX',
  tagline: 'Dialogue. Diplomacy. Collaboration.',
  description: 'A meeting place for dialogue, diplomacy, and new perspectives.',

  dates: 'DATES TO BE ANNOUNCED',
  // Örn. '2027-03-12T09:00:00+03:00'. Boşsa geri sayım gizlenir.
  startDate: '',
  // Aynı biçimde. Bu andan sonra başvurular kapanır; boşsa hep açık kalır.
  registrationDeadline: '',

  venue: 'VENUE TO BE ANNOUNCED',
  city: 'Host City',
  country: 'Host Country',
  // Google Maps araması, örn. 'Lütfi Kırdar Istanbul'. Boşsa harita bağlantısı kapalıdır.
  mapQuery: '',

  contactEmail: 'secretariat@example.com',
  logo: '/images/conference-logo.svg',
  songRequests: true,
};
