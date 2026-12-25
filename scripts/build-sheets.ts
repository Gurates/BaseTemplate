import { writeFileSync } from 'node:fs';
import { renderSheetsScript, SCRIPT_PATH } from './sheets-script.ts';

writeFileSync(SCRIPT_PATH, renderSheetsScript());
console.log(`${SCRIPT_PATH} güncellendi. Apps Script'e yapıştırıp yeni sürüm olarak dağıtın.`);
