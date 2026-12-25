export type PageView = 'home' | 'committees' | 'apply';

export type IconName = 'user' | 'users' | 'gavel' | 'settings' | 'camera' | 'landmark' | 'globe' | 'map-pin' | 'mic' | 'calendar' | 'star';

export interface Conference {
  name: string;
  year: string;
  tagline: string;
  description: string;
  dates: string;
  startDate: string;
  registrationDeadline: string;
  venue: string;
  city: string;
  country: string;
  mapQuery: string;
  contactEmail: string;
  logo: string;
  songRequests: boolean;
}

export interface Committee {
  id: string;
  acronym: string;
  name: string;
  level: string;
  seats: number | string;
  agenda: string;
  description: string;
  image?: string;
  team?: { role: string; name: string }[];
  cabinets?: string[];
}

export interface Letter {
  name: string;
  role: string;
  title: string;
  paragraphs: string[];
}

export interface Highlight {
  icon: IconName;
  title: string;
  text: string;
  page?: PageView;
}

export interface Speaker {
  name: string;
  role: string;
  topic?: string;
  image?: string;
}

export interface ScheduleDay {
  title: string;
  date: string;
  sessions: { time: string; title: string; location?: string }[];
}

export interface Field {
  key: string;
  label: string;
  /** Google Sheets sütun başlığı; boşsa label kullanılır. */
  column?: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'textarea' | 'select' | 'committee';
  required?: boolean;
  /** Metinde karakter, number türünde değer sınırı. */
  min?: number;
  max?: number;
  options?: string[];
  placeholder?: string;
  wide?: boolean;
}

export interface FormDefinition {
  enabled: boolean;
  /** Google Sheets sekme adı. */
  sheet: string;
  icon: IconName;
  name: string;
  summary: string;
  title: string;
  description: string;
  sections: { title: string; fields: Field[] }[];
}
