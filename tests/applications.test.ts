import assert from 'node:assert/strict';
import { createHash, randomUUID, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { renderSheetsScript, SCRIPT_PATH } from '../scripts/sheets-script.ts';
import { handleApplicationRequest, validateApplication } from '../server/application-api.ts';
import { submissionTypes } from '../shared/applications.ts';
import { conference } from '../site/conference.ts';
import { fixtures } from './fixtures.ts';

const secret = 'test-only-secret-'.repeat(4);
const env = { APPLICATIONS_WEBHOOK_URL: 'https://script.google.com/macros/s/test-deployment/exec', APPLICATIONS_WEBHOOK_SECRET: secret };
const json = { 'content-type': 'application/json' };

// Testler, sitedeki son tarih geçse de çalışmalı.
conference.registrationDeadline = '';

// Google Sheets'in bellekteki taklidi.
class Sheet {
  rows: any[][] = [];
  getMaxColumns() { return 30; }
  getLastRow() { return this.rows.length; }
  getMaxRows() { return 1000; }
  setColumnWidths() {}
  setColumnWidth() {}
  setRowHeight() {}
  setFrozenRows() {}
  hideColumns() {}
  getRange(row: number, col: number, height = 1, width = 1) {
    const sheet=this;
    return {
      setValues(values: unknown[][]) { for(let i=0;i<values.length;i++) {sheet.rows[row-1+i] ||= []; for(let j=0;j<values[i].length;j++) sheet.rows[row-1+i][col-1+j]=values[i][j];} return this; },
      setWrap(){return this;},setVerticalAlignment(){return this;},setFontSize(){return this;},createFilter(){return this;},
      setFontWeight() {return this;},setBackground(){return this;},setFontColor(){return this;},setNumberFormat(){return this;},
      getDisplayValues() { return Array.from({length:height},(_,i)=>Array.from({length:width},(_,j)=>String(sheet.rows[row-1+i]?.[col-1+j] ?? ''))); },
      getValue() {return sheet.rows[row-1]?.[col-1];},
      createTextFinder(text: string) {return {matchEntireCell(){return this;},useRegularExpression(){return this;},findNext(){const i=sheet.rows.findIndex((values,index)=>index>=row-1&&index<row-1+height&&values[col-1]===text);return i<0?null:{getRow:()=>i+1};}};},
    };
  }
}

const sheets = new Map<string, Sheet>();
let locked = false;
let allowLock = true;
const receiver = vm.createContext({
  PropertiesService: { getScriptProperties: () => ({ getProperty: (key: string) => key === 'SPREADSHEET_ID' ? 'test-book' : secret }) },
  Utilities: { DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' }, computeDigest: (_: string, text: string) => Array.from(createHash('sha256').update(text).digest()), formatDate: () => '2026-10-29 12:00:00' },
  SpreadsheetApp: { openById: () => ({ getSheetByName: (name: string) => sheets.get(name), insertSheet: (name: string) => { const sheet = new Sheet(); sheets.set(name, sheet); return sheet; } }), flush: () => {} },
  LockService: { getScriptLock: () => ({ tryLock: () => { locked = allowLock; return locked; }, hasLock: () => locked, releaseLock: () => { locked = false; } }) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (content: string) => ({ content, setMimeType() { return this; } }) },
});
vm.runInContext(renderSheetsScript(), receiver);
receiver.setupSheets();

const receive = (payload: unknown) => JSON.parse(receiver.doPost({ postData: { contents: JSON.stringify(payload) } }).content);
let forwarded = 0;
const google = (async (_: string, options: RequestInit) => {
  forwarded++;
  return new Response(JSON.stringify(receive(JSON.parse(options.body as string))));
}) as typeof fetch;
const submit = (payload: unknown, headers: Record<string, string> = {}, send = google) => handleApplicationRequest('POST', { ...json, ...headers }, JSON.stringify(payload), env, send);
const rowCount = () => [...sheets.values()].reduce((total, sheet) => total + sheet.rows.length, 0);

const [type, data] = Object.entries(fixtures)[0];
const { fields, sheet: tab } = submissionTypes[type];
const valid = () => ({ type, data, requestId: randomUUID() });
const withField = (key: string, value: unknown) => ({ type, data: { ...data, [key]: value }, requestId: randomUUID() });

test('Code.gs formlarla güncel', () => {
  assert.equal(readFileSync(SCRIPT_PATH, 'utf8').replaceAll('\r\n', '\n'), renderSheetsScript(), 'npm run sheets:build çalıştırın');
});

test('her form kaydedilir ve tekrar gönderim yeni satır açmaz', async () => {
  for (const [formType, formData] of Object.entries(fixtures)) {
    const request = { type: formType, data: formData, requestId: randomUUID() };
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await submit(request);
      assert.equal(result.statusCode, 200, `${formType}: ${result.body}`);
      assert.equal(JSON.parse(result.body).requestId, request.requestId);
    }
  }
  for (const sheet of sheets.values()) assert.equal(sheet.rows.length, 2);
});

test('tarayıcı istemcisi HTTPS olmadan da geçerli istek üretir', async context => {
  context.mock.method(globalThis, 'fetch', async (_: string, options: RequestInit) => {
    const payload = JSON.parse(options.body as string);
    validateApplication(payload);
    return new Response(JSON.stringify({ success: true, requestId: payload.requestId }));
  });
  context.mock.getter(globalThis, 'crypto', () => ({ getRandomValues: (bytes: Uint8Array) => webcrypto.getRandomValues(bytes) }) as Crypto);
  const { submitApplication } = await import('../src/lib/applications.ts');
  for (const [formType, formData] of Object.entries(fixtures)) await submitApplication(formType, formData);
});

test('geçersiz başvurular Google\'a iletilmez', async () => {
  const before = forwarded;
  const text = fields.find(field => !field.type || field.type === 'text')!;
  const bad: [string, unknown][] = [
    ['prototip anahtarı', { ...valid(), type: '__proto__' }],
    ['bilinmeyen istek alanı', { ...valid(), action: 'read' }],
    ['bilinmeyen form alanı', withField('status', 'approved')],
    ['bozuk istek kimliği', { ...valid(), requestId: 'bad' }],
    ['dolu bot tuzağı', { ...valid(), website: 'https://spam.example' }],
    ['null karakter', withField(text.key, 'abc\u0000')],
    ['uzun metin', withField(text.key, 'A'.repeat(5001))],
    ['nesne değer', withField(text.key, { a: 1 })],
  ];
  for (const field of fields) {
    if (field.required) bad.push([`${field.key} boş`, withField(field.key, ' ')]);
    if (field.type && !['text', 'textarea'].includes(field.type)) bad.push([`${field.key} geçersiz`, withField(field.key, 'bad')]);
  }
  const preferences = fields.filter(field => field.type === 'committee');
  if (preferences.length > 1) bad.push(['aynı komite', withField(preferences[1].key, data[preferences[0].key])]);
  for (const [label, payload] of bad) assert.equal((await submit(payload)).statusCode, 400, label);
  assert.equal(forwarded, before);
});

test('sayı sınırları uygulanır', async () => {
  for (const [formType, { fields: formFields }] of Object.entries(submissionTypes)) {
    for (const field of formFields.filter(({ type: fieldType, max }) => fieldType === 'number' && max)) {
      for (const value of [field.max! + 1, -1, 1.5]) {
        assert.equal((await submit({ type: formType, requestId: randomUUID(), data: { ...fixtures[formType], [field.key]: value } })).statusCode, 400);
      }
    }
  }
});

test('hatalı HTTP istekleri reddedilir', async () => {
  const before = forwarded;
  for (const method of ['GET', 'HEAD', 'OPTIONS', 'PUT', 'PATCH', 'DELETE']) {
    const result = await handleApplicationRequest(method, {}, '', env, google);
    assert.equal(result.statusCode, 405);
    assert.equal(result.headers['Cache-Control'], 'no-store');
  }
  for (const contentType of ['text/plain', 'application/jsonp']) assert.equal((await submit(valid(), { 'content-type': contentType })).statusCode, 415);
  const crossSite: Record<string, string>[] = [{ 'sec-fetch-site': 'cross-site' }, { origin: 'https://attacker.example', host: 'site.example' }, { origin: 'null', host: 'site.example' }];
  for (const headers of crossSite) {
    assert.equal((await submit(valid(), headers)).statusCode, 403);
  }
  assert.equal((await handleApplicationRequest('POST', json, '{', env, google)).statusCode, 400);
  assert.equal((await handleApplicationRequest('POST', json, 'x'.repeat(65537), env, google)).statusCode, 413);
  assert.equal((await handleApplicationRequest('POST', json, JSON.stringify(valid()), {}, google)).statusCode, 503);
  assert.equal(forwarded, before);
  assert.equal((await submit(valid(), { host: 'site.example', origin: 'https://site.example' })).statusCode, 200);
});

test('son tarihten sonra başvuru alınmaz', async () => {
  conference.registrationDeadline = '2020-01-01T00:00:00Z';
  try {
    assert.equal((await submit(valid())).statusCode, 403);
  } finally {
    conference.registrationDeadline = '';
  }
});

test('Google hataları başarı gibi gösterilmez ve secret sızmaz', async () => {
  const responses = [
    async () => new Response('not JSON'),
    async () => new Response(JSON.stringify({ success: true, requestId: 'wrong' })),
    async () => { throw new Error(`Timeout ${secret}`); },
  ];
  for (const send of responses) {
    const result = await submit(valid(), {}, send as typeof fetch);
    assert.equal(result.statusCode, 502);
    assert.ok(!result.body.includes(secret));
  }
});

test('Apps Script alıcısı yetkisiz ve bozuk istekleri reddeder', () => {
  const before = rowCount();
  assert.equal(JSON.parse(receiver.doGet().content).success, false);
  for (const payload of [null, [], { ...valid(), secret: 'bad' }, { ...valid(), secret, type: '__proto__' }, { ...valid(), secret, action: 'read' }, { ...valid(), secret, spreadsheetId: 'other-file' }]) {
    assert.equal(receive(payload).success, false);
  }
  allowLock = false;
  assert.equal(receive({ ...validateApplication(valid()), secret }).success, false);
  allowLock = true;
  assert.equal(rowCount(), before);
});

test('tabloya formül enjekte edilemez, kayıtlı başvuru değiştirilemez', () => {
  const key = fields.find(field => !field.type || field.type === 'text')!.key;
  const injected = withField(key, '=IMPORTXML("evil","x")');
  assert.equal(receive({ ...validateApplication(injected), secret }).success, true);
  assert.ok(sheets.get(tab)!.rows.at(-1)!.some(value => typeof value === 'string' && value.startsWith("'=IMPORTXML")));
  assert.equal(receive({ ...validateApplication({ ...injected, data: { ...injected.data, [key]: 'Changed payload' } }), secret }).success, false);
});

test('Netlify fonksiyonu istekleri API\'ye aktarır', async context => {
  context.mock.method(globalThis, 'fetch', google);
  Object.assign(process.env, env);
  const { default: handler } = await import('../netlify/functions/applications.ts');
  const post = (origin: string) => handler(new Request('https://site.example/api/applications', { method: 'POST', headers: { ...json, origin }, body: JSON.stringify(valid()) }));
  assert.equal((await post('https://site.example')).status, 200);
  assert.equal((await post('https://attacker.example')).status, 403);
});
