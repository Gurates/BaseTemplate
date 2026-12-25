import type { Highlight, Letter, ScheduleDay, Speaker } from '../src/types.ts';
import { committees } from './committees.ts';
import { conference } from './conference.ts';

// Boş bırakılan listelerin bölümü ana sayfada görünmez.

export const letters: Letter[] = [
  {
    name: 'Secretary-General Name',
    role: 'Conference Host',
    title: 'A voice for every delegate.',
    paragraphs: [
      'Dear Delegates, Advisors, and Distinguished Guests,',
      'It is a pleasure to welcome you to our conference. Our conference begins with a simple belief: every voice can bring a new perspective, and every conversation can become the start of meaningful change.',
      'As we come together at our conference, we invite you to challenge your assumptions, listen with curiosity, and approach each debate with courage and respect. The ideas you share and the friendships you build will make this experience your own.',
      'We look forward to welcoming you to our community and writing this chapter together.',
    ],
  },
  {
    name: 'Director-General Name',
    role: 'Conference Host',
    title: 'Together, beyond the debate.',
    paragraphs: [
      'Dear Members of the conference community,',
      'Welcome to a gathering built on collaboration, imagination, and the willingness to understand one another. Our conference is an invitation to explore difficult questions and discover what we can achieve together.',
      'Whether this is your first committee or your next diplomatic adventure, we hope you find the confidence to speak, the patience to listen, and the inspiration to keep learning. Every resolution begins with people choosing to work side by side.',
      'We are excited to meet you at our conference and share a memorable experience of debate, discovery, and friendship.',
    ],
  },
];

export const highlights: Highlight[] = [
  { icon: 'landmark', title: `${committees.length} Committees`, text: 'Discover our General Assembly and specialized bodies.', page: 'committees' },
  { icon: 'globe', title: 'Crisis Simulation', text: 'Step into history and shape the course of international debate.', page: 'committees' },
  { icon: 'map-pin', title: conference.city, text: conference.dates },
];

// Örn. { name: 'Jane Doe', role: 'Former Ambassador', topic: 'Diplomacy today', image: '/images/jane.jpg' }
export const speakers: Speaker[] = [];

// Örn. { title: 'Day 1', date: '12 March', sessions: [{ time: '09:00', title: 'Opening Ceremony', location: 'Main Hall' }] }
export const schedule: ScheduleDay[] = [];

export const locationHeading = 'A meeting point for new perspectives.';
