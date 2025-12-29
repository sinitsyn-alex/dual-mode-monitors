import { getInformation } from './puppeteer.ts';
import { updateSpreadsheets } from './spreadsheets.ts';

(async () => {
  const result = await getInformation(2025);
  await updateSpreadsheets(result, 2025);
})();
