import { handleApplicationRequest } from '../../server/application-api.ts';

export default async (request: Request) => {
  const siteHost = new URL(request.url).host;
  const headers: Record<string, string> = Object.fromEntries(request.headers);
  if (!headers.host || headers.origin === `https://${siteHost}`) headers.host = siteHost;
  const result = await handleApplicationRequest(request.method, headers, await request.text(), process.env);
  return new Response(result.body, { status: result.statusCode, headers: result.headers });
};

export const config = {
  path: '/api/applications',
  // Okullar tek IP paylaşabildiği için sınır çok düşük tutulmadı.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
