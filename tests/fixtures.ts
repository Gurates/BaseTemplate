import { committees } from '../site/committees.ts';
import { submissionTypes } from '../shared/applications.ts';
import type { Field } from '../src/types.ts';

function sample(field: Field, committeeIndex: number): string | number {
  switch (field.type) {
    case 'email': return 'integration-test@example.invalid';
    case 'tel': return '05550000000';
    case 'number': return field.min ?? 1;
    case 'select': return field.options![0];
    case 'committee': return committees[committeeIndex]?.id ?? '';
    default: return '[TEST] Synthetic data. '.repeat(Math.ceil((field.min ?? 1) / 20)).trim().slice(0, field.max ?? 100);
  }
}

export const fixtures = Object.fromEntries(Object.entries(submissionTypes).map(([type, { fields }]) => {
  let committeeIndex = 0;
  return [type, Object.fromEntries(fields.map(field => [field.key, sample(field, field.type === 'committee' ? committeeIndex++ : 0)]))];
}));
