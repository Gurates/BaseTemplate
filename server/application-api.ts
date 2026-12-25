import { isRegistrationOpen, SONG_FORM, submissionTypes, validateFields } from '../shared/applications.ts';

type Env = Record<string, string | undefined>;

export const MAX_BODY_BYTES = 65536;
export const WEBHOOK_URL = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

export function validateApplication(input: unknown) {
  if (!isObject(input)) throw new Error('Invalid application.');
  if (Object.keys(input).some(key => !['type', 'data', 'requestId', 'website'].includes(key))) throw new Error('Unexpected request field.');
  const { type, data, requestId, website } = input;
  // website, yalnızca botların doldurduğu gizli alandır.
  if (website) throw new Error('Please refresh the page and enter your details manually.');
  if (typeof type !== 'string' || !Object.hasOwn(submissionTypes, type) || typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) throw new Error('Invalid application type or request ID.');
  if (!isObject(data)) throw new Error('Invalid form data.');
  const { fields } = submissionTypes[type];
  if (Object.keys(data).some(key => !fields.some(field => field.key === key))) throw new Error('Unexpected form field.');
  const { values, errors } = validateFields(fields, data);
  const [firstError] = Object.values(errors);
  if (firstError) throw new Error(firstError);
  return { type, data: values, requestId };
}

function isCrossSite(headers: Env) {
  if (headers['sec-fetch-site'] === 'cross-site') return true;
  if (!headers.origin) return false;
  try {
    const origin = new URL(headers.origin);
    return !['http:', 'https:'].includes(origin.protocol) || origin.host !== headers.host;
  } catch {
    return true;
  }
}

export async function handleApplicationRequest(method: string | undefined, headers: Env, body: string, env: Env, send: typeof fetch = fetch) {
  const reply = (statusCode: number, payload: Record<string, unknown>) => ({
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Allow: 'POST' },
    body: JSON.stringify(payload),
  });

  if (method !== 'POST') return reply(405, { error: 'Method not allowed.' });
  if (isCrossSite(headers)) return reply(403, { error: 'Cross-site submissions are not allowed.' });
  if ((headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, { error: 'JSON content is required.' });
  if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) return reply(413, { error: 'Application is too large.' });

  let application: ReturnType<typeof validateApplication>;
  try {
    application = validateApplication(JSON.parse(body));
  } catch (error) {
    return reply(400, { error: error instanceof SyntaxError ? 'Invalid JSON.' : (error as Error).message });
  }
  if (application.type !== SONG_FORM && !isRegistrationOpen()) return reply(403, { error: 'Applications are closed.' });

  const url = env.APPLICATIONS_WEBHOOK_URL || '';
  const secret = env.APPLICATIONS_WEBHOOK_SECRET || '';
  if (!WEBHOOK_URL.test(url) || secret.length < 32) return reply(503, { error: 'Applications are temporarily unavailable. Please try again later.' });

  try {
    const response = await send(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...application, secret }),
      signal: AbortSignal.timeout(25000),
      redirect: 'follow',
    });
    const result = await response.json() as { success?: boolean; requestId?: string } | null;
    if (!response.ok || result?.success !== true || result.requestId !== application.requestId) return reply(502, { error: 'Your application could not be saved. Please try again.' });
    return reply(200, { success: true, requestId: application.requestId });
  } catch {
    return reply(502, { error: 'We couldn’t confirm your submission. Please try again.' });
  }
}
