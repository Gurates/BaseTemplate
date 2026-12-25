import { readFileSync } from 'node:fs';
import { loadEnv, type Plugin } from 'vite';
import { conference } from '../site/conference.ts';
import { handleApplicationRequest, MAX_BODY_BYTES } from './application-api.ts';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

export function conferenceMetadata(): Plugin {
  return {
    name: 'conference-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const values: Record<string, string> = {
          title: `${conference.name} ${conference.year} | ${conference.tagline}`,
          description: `${conference.name} — ${conference.description}`,
          logo: conference.logo,
          themeColor: /--brand:\s*([^;]+);/.exec(readFileSync('site/theme.css', 'utf8'))?.[1] ?? '#000000',
        };
        return html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => escapeHtml(values[key] ?? ''));
      },
    },
  };
}

const PRIVATE_PATHS = /(^|\/)\.env[^/]*(\/|$)|(^|\/)\.git(\/|$)|^\/(server|scripts|netlify|tests)(\/|$)|\.(pem|key|crt|sql)$/;

export function applicationApi(): Plugin {
  return {
    name: 'application-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let pathname: string;
        try {
          pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname).toLowerCase();
        } catch {
          res.writeHead(400).end();
          return;
        }
        if (!PRIVATE_PATHS.test(pathname) && pathname !== '/__open-in-editor') return next();
        res.writeHead(403, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end('Forbidden');
      });

      server.middlewares.use('/api', async (req, res) => {
        const json = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
        if (new URL(req.url || '/', 'http://localhost').pathname !== '/applications') {
          res.writeHead(404, json).end(JSON.stringify({ error: 'Not found.' }));
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > MAX_BODY_BYTES) {
            res.writeHead(413, json).end(JSON.stringify({ error: 'Application is too large.' }));
            return;
          }
          chunks.push(chunk);
        }
        const headers = Object.fromEntries(Object.entries(req.headers).map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : value]));
        const result = await handleApplicationRequest(req.method, headers, Buffer.concat(chunks).toString('utf8'), loadEnv('', process.cwd(), ''));
        res.writeHead(result.statusCode, result.headers).end(result.body);
      });
    },
  };
}
