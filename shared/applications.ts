import { committees } from '../site/committees.ts';
import { conference } from '../site/conference.ts';
import { forms } from '../site/forms.ts';
import type { Field, FormDefinition } from '../src/types.ts';

export const SONG_FORM = 'song';

const songForm: Pick<FormDefinition, 'sheet' | 'sections'> = {
  sheet: 'Song Requests',
  sections: [{ title: 'Song', fields: [
    { key: 'song_title', label: 'Song name', required: true, max: 120 },
    { key: 'artist', label: 'Artist', max: 120 },
  ] }],
};

export const enabledForms = Object.entries(forms).filter(([, form]) => form.enabled);

export const submissionTypes: Record<string, { sheet: string; fields: Field[] }> = Object.fromEntries(
  [...enabledForms, ...(conference.songRequests ? [[SONG_FORM, songForm] as const] : [])]
    .map(([type, form]) => [type, { sheet: form.sheet, fields: form.sections.flatMap(section => section.fields) }]),
);

const DEFAULT_MAX = { text: 150, email: 100, tel: 25, number: 100000, textarea: 3000, select: 100, committee: 100 };
export const fieldMax = (field: Field) => field.max ?? DEFAULT_MAX[field.type ?? 'text'];
export const columnName = (field: Field) => field.column ?? field.label;

export const isRegistrationOpen = (now = Date.now()) =>
  !conference.registrationDeadline || now < Date.parse(conference.registrationDeadline);

function checkField(field: Field, value: string): string | undefined {
  const name = columnName(field);
  if (!value) return field.required ? `${name} is required.` : undefined;
  if (value.includes('\u0000')) return `${name} contains invalid characters.`;
  const max = fieldMax(field);
  if (field.type === 'number') {
    const min = field.min ?? 0;
    const number = Number(value);
    return /^\d+$/.test(value) && number >= min && number <= max ? undefined : `${name} must be a whole number between ${min} and ${max}.`;
  }
  if (value.length > max) return `${name} must be at most ${max} characters.`;
  if (field.min && value.length < field.min) return `${name} must be at least ${field.min} characters.`;
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.';
  if (field.type === 'tel' && value.replace(/\D/g, '').length < 7) return 'Please enter a valid phone number (at least 7 digits).';
  if (field.type === 'select' && !field.options?.includes(value)) return `Please choose a valid ${name.toLowerCase()}.`;
  if (field.type === 'committee' && !committees.some(committee => committee.id === value)) return 'Please choose a valid committee.';
}

export function validateFields(fields: Field[], source: Record<string, unknown>) {
  const values: Record<string, string | number> = {};
  const errors: Record<string, string> = {};
  const chosen = new Set<string>();
  for (const field of fields) {
    const raw = source[field.key] ?? '';
    if (typeof raw !== 'string' && !(field.type === 'number' && typeof raw === 'number')) {
      errors[field.key] = `${columnName(field)} is invalid.`;
      continue;
    }
    const value = String(raw).trim();
    let error = checkField(field, value);
    if (!error && field.type === 'committee' && value) {
      if (chosen.has(value)) error = 'Please choose a different committee for each preference.';
      chosen.add(value);
    }
    if (error) errors[field.key] = error;
    else values[field.key] = field.type === 'number' && value ? Number(value) : value;
  }
  return { values, errors };
}
