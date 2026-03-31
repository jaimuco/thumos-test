import { NextRequest, NextResponse } from 'next/server';
import { getSheetData, appendRow, updateCell, updateRow } from '@/lib/sheets';

export async function GET(request: NextRequest) {
  try {
    const [pipeline, activityLog, territory] = await Promise.all([
      getSheetData('Pipeline'),
      getSheetData('Activity Log'),
      getSheetData('Territory Map'),
    ]);

    return NextResponse.json({
      pipeline,
      activityLog,
      territory,
    });
  } catch (error) {
    console.error('Error fetching sheets data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sheet data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'appendActivity': {
        const { date, gymName, activityType, contactPerson, outcome, nextStep, loggedBy } = params;
        await appendRow('Activity Log', [
          date,
          gymName,
          activityType,
          contactPerson,
          outcome,
          nextStep,
          loggedBy,
        ]);
        return NextResponse.json({ success: true });
      }

      case 'updatePipeline': {
        const { rowIndex, values } = params;
        await updateRow('Pipeline', rowIndex, values);
        return NextResponse.json({ success: true });
      }

      case 'updateCell': {
        const { sheetName, row, col, value } = params;
        await updateCell(sheetName, row, col, value);
        return NextResponse.json({ success: true });
      }

      case 'updateActivity': {
        const { rowIndex, values } = params;
        await updateRow('Activity Log', rowIndex, values);
        return NextResponse.json({ success: true });
      }

      case 'updateTerritory': {
        const { rowIndex, values } = params;
        await updateRow('Territory Map', rowIndex, values);
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error processing sheets request:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
