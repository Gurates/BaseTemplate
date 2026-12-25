import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import './build-sheets.ts';

const env = readFileSync(existsSync('.env') ? '.env' : '.env.example', 'utf8');
const emptySecret = /^APPLICATIONS_WEBHOOK_SECRET=[ \t]*$/m;

if (emptySecret.test(env)) {
  writeFileSync('.env', env.replace(emptySecret, `APPLICATIONS_WEBHOOK_SECRET=${randomBytes(32).toString('hex')}`));
  console.log('.env hazır: APPLICATIONS_WEBHOOK_SECRET oluşturuldu.');
} else {
  console.log('.env içinde zaten bir secret var; değiştirilmedi.');
}
console.log('Sıradaki adım: scripts/google-sheets/README.md');
