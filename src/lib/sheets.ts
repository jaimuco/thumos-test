import { google } from 'googleapis';

const sheets = google.sheets('v4');

interface AuthClient {
  projectId: string;
  privateKey: string;
  clientEmail: string;
}

function getAuthClient(): AuthClient {
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  return {
    projectId: 'thumos-crm',
    privateKey,
    clientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
  };
}

async function getAuthenticatedSheets() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

export interface PipelineRow {
  'Gym/Facility Name': string;
  'Facility Type': string;
  'Neighborhood/Area': string;
  'Contact Name': string;
  'Contact Role': string;
  'Phone': string;
  'Email': string;
  'Instagram Handle': string;
  'Source': string;
  'Pipeline Stage': string;
  'Assigned To': string;
  'First Contact Date': string;
  'Last Contact Date': string;
  'Next Follow-Up Date': string;
  'Samples Delivered?': string;
  'Sample Drop Date': string;
  'Deal Type': string;
  'Monthly Revenue ($)': string;
  'Notes': string;
}

export interface ActivityLogRow {
  'Date': string;
  'Gym Name': string;
  'Activity Type': string;
  'Contact Person': string;
  'Outcome': string;
  'Next Step': string;
  'Logged By': string;
}

export interface TerritoryMapRow {
  'Neighborhood/Area': string;
  'Phase': string;
  'Status': string;
  '# Gyms Identified': string;
  '# Contacted': string;
  '# Partners': string;
  'Notes': string;
  'Contact Rate (%)': string;
  'Conversion Rate (%)': string;
}

export type SheetName = 'Pipeline' | 'Activity Log' | 'Territory Map';

async function getSheetData(sheetName: SheetName): Promise<any[]> {
  const sheetsApi = await getAuthenticatedSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEETS_ID not configured');
  }

  try {
    const response = await sheetsApi.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
    });

    const rows = response.data.values || [];
    if (rows.length === 0) {
      return [];
    }

    const headers = rows[0];
    const dataRows = rows.slice(1);

    return dataRows
      .filter((row) => row.some((cell) => cell)) // Filter out empty rows
      .map((row) => {
        const obj: any = {};
        headers.forEach((header: string, index: number) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });
  } catch (error) {
    console.error(`Error fetching sheet data for ${sheetName}:`, error);
    throw error;
  }
}

async function appendRow(sheetName: SheetName, values: string[]): Promise<void> {
  const sheetsApi = await getAuthenticatedSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEETS_ID not configured');
  }

  try {
    await sheetsApi.spreadsheets.values.append({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [values],
      },
    });
  } catch (error) {
    console.error(`Error appending row to ${sheetName}:`, error);
    throw error;
  }
}

async function updateCell(
  sheetName: SheetName,
  row: number,
  col: number,
  value: string
): Promise<void> {
  const sheetsApi = await getAuthenticatedSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEETS_ID not configured');
  }

  // Convert to A1 notation: row is 1-indexed, col is 0-indexed
  const colLetter = String.fromCharCode(65 + col);
  const cellRef = `${colLetter}${row}`;

  try {
    await sheetsApi.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!${cellRef}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [[value]],
      },
    });
  } catch (error) {
    console.error(`Error updating cell ${cellRef} in ${sheetName}:`, error);
    throw error;
  }
}

async function updateRow(
  sheetName: SheetName,
  rowIndex: number,
  values: string[]
): Promise<void> {
  const sheetsApi = await getAuthenticatedSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEETS_ID not configured');
  }

  // rowIndex is 0-indexed for data rows, but sheet rows are 1-indexed (row 1 is headers)
  const sheetRow = rowIndex + 2; // +1 for header, +1 to convert to 1-indexed

  try {
    await sheetsApi.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A${sheetRow}:Z${sheetRow}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [values],
      },
    });
  } catch (error) {
    console.error(`Error updating row ${sheetRow} in ${sheetName}:`, error);
    throw error;
  }
}

export { getSheetData, appendRow, updateCell, updateRow };
