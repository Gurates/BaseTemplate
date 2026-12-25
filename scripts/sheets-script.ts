import { readFileSync } from 'node:fs';
import { columnName, fieldMax, submissionTypes } from '../shared/applications.ts';

export const SCRIPT_PATH = 'scripts/google-sheets/Code.gs';

export const sheetFields = Object.fromEntries(Object.entries(submissionTypes).map(([type, { fields }]) => [
  type,
  Object.fromEntries(fields.map(field => [field.key, {
    label: columnName(field),
    max: fieldMax(field),
    required: !!field.required,
    ...(field.type === 'number' && { number: true }),
  }])),
]));

const sheetTabs = Object.fromEntries(Object.entries(submissionTypes).map(([type, { sheet }]) => [type, sheet]));

export const renderSheetsScript = () => [
  '// npm run sheets:build ile üretilir; elle düzenlemeyin.',
  `const APPLICATION_FIELDS = ${JSON.stringify(sheetFields, null, 2)};`,
  `const TAB_NAMES = ${JSON.stringify(sheetTabs, null, 2)};`,
  '',
  readFileSync('scripts/google-sheets/receiver-template.gs', 'utf8').replaceAll('\r\n', '\n'),
].join('\n');
