import { NextResponse } from 'next/server';
import { getLatestExcelPath } from '@/lib/excelStore';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const filePath = getLatestExcelPath();

    if (!filePath || !fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: 'No Excel file found. Run a sync first.' },
        { status: 404 }
      );
    }

    const buffer = fs.readFileSync(filePath);
    const filename = path.basename(filePath);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (err) {
    console.error('[api/export] Error:', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
