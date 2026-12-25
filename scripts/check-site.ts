import { existsSync, readFileSync } from 'node:fs';
import { committees } from '../site/committees.ts';
import { conference } from '../site/conference.ts';
import { speakers } from '../site/content.ts';
import { enabledForms, SONG_FORM, submissionTypes } from '../shared/applications.ts';
import { renderSheetsScript, SCRIPT_PATH } from './sheets-script.ts';

const errors: string[] = [];
const warnings: string[] = [];
const duplicates = (values: string[]) => [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];

function checkImage(owner: string, path?: string) {
  if (!path) return;
  if (!path.startsWith('/')) errors.push(`${owner}: görsel "/images/..." biçiminde olmalı (${path}). Dış adresleri güvenlik politikası engeller.`);
  else if (!existsSync(`public${path}`)) errors.push(`${owner}: public${path} bulunamadı.`);
}

for (const key of ['startDate', 'registrationDeadline'] as const) {
  const value = conference[key];
  if (value && (Number.isNaN(Date.parse(value)) || !/T.*(Z|[+-]\d\d:\d\d)$/.test(value))) errors.push(`conference.ts: ${key} "2027-03-12T09:00:00+03:00" biçiminde olmalı.`);
}
checkImage('conference.ts logo', conference.logo);
speakers.forEach(speaker => checkImage(`content.ts ${speaker.name}`, speaker.image));

for (const id of duplicates(committees.map(committee => committee.id))) errors.push(`committees.ts: "${id}" kimliği birden fazla kez kullanılmış.`);
for (const committee of committees) {
  if (!/^[a-z0-9-]+$/.test(committee.id)) errors.push(`committees.ts: "${committee.id}" yalnızca küçük harf, rakam ve tire içerebilir.`);
  checkImage(`committees.ts ${committee.acronym}`, committee.image);
}

if (enabledForms.some(([type]) => type === SONG_FORM)) errors.push(`forms.ts: "${SONG_FORM}" adı şarkı isteklerine ayrılmıştır.`);
for (const [type, { fields }] of Object.entries(submissionTypes)) {
  for (const key of duplicates(fields.map(field => field.key))) errors.push(`forms.ts ${type}: "${key}" alanı tekrar ediyor.`);
  for (const field of fields) if (field.type === 'select' && !field.options?.length) errors.push(`forms.ts ${type}: "${field.key}" için options gerekli.`);
  const choices = fields.filter(field => field.type === 'committee' && field.required).length;
  if (choices > committees.length) errors.push(`forms.ts ${type}: ${choices} komite tercihi zorunlu ama ${committees.length} komite var.`);
}
for (const sheet of duplicates(Object.values(submissionTypes).map(({ sheet }) => sheet))) errors.push(`forms.ts: "${sheet}" sekmesi birden fazla formda kullanılmış.`);

if (conference.name === 'YOURMUN' || conference.year === '20XX') warnings.push('conference.ts: konferans adı veya yılı hâlâ örnek değer.');
if (conference.contactEmail.endsWith('@example.com')) warnings.push('conference.ts: contactEmail hâlâ örnek adres.');
if (!conference.startDate) warnings.push('conference.ts: startDate boş, geri sayım gizli.');
if (readFileSync(SCRIPT_PATH, 'utf8').replaceAll('\r\n', '\n') !== renderSheetsScript()) warnings.push('Formlar değişmiş: npm run sheets:build çalıştırıp Code.gs dosyasını Apps Script\'e yeniden yapıştırın.');

warnings.forEach(warning => console.warn(`UYARI  ${warning}`));
errors.forEach(error => console.error(`HATA   ${error}`));
if (errors.length) process.exit(1);
console.log('Site ayarları geçerli.');
