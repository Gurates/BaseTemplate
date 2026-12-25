import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { conference } from '../../site/conference';
import { forms } from '../../site/forms';
import { enabledForms, isRegistrationOpen, submissionTypes, validateFields } from '../../shared/applications';
import { FormField } from '../components/FormField';
import { Icon } from '../components/Icon';
import { submitApplication } from '../lib/applications';
import type { PageView } from '../types';

interface ApplyPageProps {
  committeeId: string;
  onNavigate: (page: PageView) => void;
}

const edition = `${conference.name} ${conference.year}`;

export function ApplyPage({ committeeId, onNavigate }: ApplyPageProps) {
  const [type, setType] = useState('');
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [website, setWebsite] = useState('');
  const sending = useRef(false);

  const form = type ? forms[type] : undefined;
  const fields = type ? submissionTypes[type].fields : [];
  const committeeFields = fields.filter(field => field.type === 'committee');
  const values: Record<string, string> = { ...(committeeId && committeeFields[0] && { [committeeFields[0].key]: committeeId }), ...drafts[type] };

  const openForm = (next: string) => {
    setType(next);
    setErrors({});
    setSubmitError('');
    window.scrollTo({ top: 0 });
  };

  const change = (key: string, value: string) => {
    setDrafts(current => ({ ...current, [type]: { ...current[type], [key]: value } }));
    setErrors(({ [key]: _, ...rest }) => rest);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending.current) return;
    const result = validateFields(fields, values);
    const firstInvalid = fields.find(field => result.errors[field.key]);
    setErrors(result.errors);
    setSubmitError(firstInvalid ? 'Please check the highlighted fields.' : '');
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid.key}`)?.focus();
      return;
    }
    sending.current = true;
    setStatus('sending');
    try {
      await submitApplication(type, result.values, website);
      setStatus('success');
      window.scrollTo({ top: 0 });
    } catch (error) {
      setSubmitError((error as Error).message);
      setStatus('idle');
    } finally {
      sending.current = false;
    }
  };

  if (status === 'success') {
    return (
      <div className="apply-page">
        <div className="apply-content apply-card apply-message" role="status">
          <CheckCircle size={64} />
          <h1>Application Submitted!</h1>
          <p>Thank you for applying to {edition}. We have received your application and will evaluate it carefully.</p>
          <button type="button" className="btn-primary" onClick={() => onNavigate('home')}>Return Home</button>
        </div>
      </div>
    );
  }

  if (!isRegistrationOpen() || !enabledForms.length) {
    return (
      <div className="apply-page">
        <div className="apply-content apply-card apply-message">
          <h1>Applications are closed</h1>
          <p>Thank you for your interest in {edition}.</p>
          <button type="button" className="btn-primary" onClick={() => onNavigate('home')}>Return Home</button>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="apply-page">
        <div className="apply-content">
          <header className="apply-header">
            <h1>Apply</h1>
            <p>Choose your role and submit your application. We look forward to seeing you.</p>
          </header>
          <div className="apply-roles">
            {enabledForms.map(([id, { icon, name, summary }]) => (
              <button type="button" className="apply-role" key={id} onClick={() => openForm(id)}>
                <Icon name={icon} />
                <span><strong>{name}</strong>{summary}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="apply-page">
      <div className="apply-content">
        <div className="apply-toolbar">
          <button type="button" onClick={() => openForm('')} disabled={status === 'sending'}><ArrowLeft size={16} /> Back to roles</button>
          <span>{edition} // {form.name}</span>
        </div>
        <div className="apply-card">
          <header className="apply-header">
            <h1>{form.title}</h1>
            <p>{form.description}</p>
          </header>
          <form onSubmit={submit} noValidate>
            <div hidden>
              <label htmlFor="website">Do not fill this field</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} />
            </div>
            {form.sections.map(section => (
              <fieldset key={section.title} disabled={status === 'sending'}>
                <legend>{section.title}</legend>
                <div className="form-grid">
                  {section.fields.map(field => (
                    <FormField
                      key={field.key}
                      field={field}
                      value={values[field.key] ?? ''}
                      error={errors[field.key]}
                      takenCommittees={committeeFields.map(({ key }) => values[key])}
                      onChange={value => change(field.key, value)}
                    />
                  ))}
                </div>
              </fieldset>
            ))}
            {submitError && <p className="apply-error" role="alert">{submitError}</p>}
            <button type="submit" className="btn-primary apply-submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
