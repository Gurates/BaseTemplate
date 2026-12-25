// Kullanım: npm run sheets:test -- [form|all]
import { randomUUID } from 'node:crypto';
import { loadEnv } from 'vite';
import { handleApplicationRequest } from '../server/application-api.ts';
import { fixtures } from '../tests/fixtures.ts';

const env = loadEnv('development', process.cwd(), '');
const selected = process.argv[2] ?? Object.keys(fixtures)[0];
const entries = Object.entries(fixtures).filter(([type]) => selected === 'all' || type === selected);
if (!entries.length) {
  console.error(`Bilinmeyen form: ${selected}. Seçenekler: all, ${Object.keys(fixtures).join(', ')}`);
  process.exit(1);
}

for (const [type, data] of entries) {
  const body = JSON.stringify({ type, requestId: randomUUID(), data });
  // İkinci gönderim, tekrarın yeni satır açmadığını doğrular.
  for (const attempt of ['kayıt', 'tekrar']) {
    const result = await handleApplicationRequest('POST', { 'content-type': 'application/json' }, body, env);
    console.log(`${type} (${attempt}): HTTP ${result.statusCode} ${result.body}`);
    if (result.statusCode !== 200) process.exit(1);
  }
}
console.log('Tabloya [TEST] satırları eklendi; kontrol edip silebilirsiniz.');
