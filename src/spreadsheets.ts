import path from 'node:path';
import process from 'node:process';
import { authenticate } from '@google-cloud/local-auth';
import { google } from 'googleapis';
import { TResult } from './types.ts';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];
const CREDENTIALS_PATH = path.join(process.cwd(), 'credentials.json');
const SPREADSHEET_ID = '';

export async function updateSpreadsheets(result: Array<TResult>, modelYear: number): Promise<void> {
  const sheetName = `${modelYear}`;
  const auth = await authenticate({
    scopes: SCOPES,
    keyfilePath: CREDENTIALS_PATH,
  });

  const sheets = google.sheets({ version: 'v4', auth });
  const values = [
    ['Название', 'Ссылка на Display Notifications', 'Двойной режим', 'Год', 'Модель матрицы'],
    ...result.map(item => [item.title, item.url, item.dualMode, item.modelYear, item.modelPanel])
  ];

  const range = `${sheetName}!A1:E${values.length}`;

  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: sheetName
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range,
    valueInputOption: 'RAW',
    requestBody: {
      values
    }
  });
}
