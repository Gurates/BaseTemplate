import { committees } from '../../site/committees';
import { fieldMax } from '../../shared/applications';
import type { Field } from '../types';

interface FormFieldProps {
  field: Field;
  value: string;
  error?: string;
  takenCommittees: string[];
  onChange: (value: string) => void;
}

export function FormField({ field, value, error, takenCommittees, onChange }: FormFieldProps) {
  const id = `field-${field.key}`;
  const props = {
    id,
    name: field.key,
    value,
    placeholder: field.placeholder,
    'aria-required': field.required,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${id}-error` : undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  const max = fieldMax(field);

  let control;
  if (field.type === 'textarea') {
    control = <textarea {...props} rows={field.min ? 6 : 4} maxLength={max} />;
  } else if (field.type === 'select') {
    control = (
      <select {...props}>
        <option value="">Select {field.label}</option>
        {field.options?.map(option => <option key={option}>{option}</option>)}
      </select>
    );
  } else if (field.type === 'committee') {
    control = (
      <select {...props}>
        <option value="">Select {field.label}</option>
        {committees.map(({ id: committee, acronym, name }) => (
          <option key={committee} value={committee} disabled={committee !== value && takenCommittees.includes(committee)}>{acronym} — {name}</option>
        ))}
      </select>
    );
  } else if (field.type === 'number') {
    control = <input {...props} type="number" min={field.min ?? 0} max={max} />;
  } else {
    control = <input {...props} type={field.type ?? 'text'} maxLength={max} />;
  }

  return (
    <div className={`form-field${field.wide || field.type === 'textarea' ? ' form-field-wide' : ''}`}>
      <label htmlFor={id}>{field.label} {field.required ? <span aria-hidden="true">*</span> : <span className="form-optional">(optional)</span>}</label>
      {control}
      {field.type === 'textarea' && field.min && <p className="form-hint">{value.trim().length} characters · Minimum {field.min}</p>}
      {error && <p className="form-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
