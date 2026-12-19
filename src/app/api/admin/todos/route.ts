import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getErrorMessage, isAdminAuthenticated } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const result = await query('SELECT * FROM todos ORDER BY id DESC');
    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { text, priority } = await req.json();
    const result = await query('INSERT INTO todos (text, priority) VALUES ($1, $2) RETURNING *', [text, priority || 'normal']);
    return NextResponse.json(result.rows[0]);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
