import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getErrorMessage } from '@/lib/adminAuth';

export async function GET() {
  try {
    const result = await query('SELECT NOW()');
    return NextResponse.json({ status: 'connected', time: result.rows[0].now });
  } catch (error: unknown) {
    return NextResponse.json({ status: 'error', error: getErrorMessage(error) }, { status: 500 });
  }
}
