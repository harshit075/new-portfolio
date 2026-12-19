import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getErrorMessage, isAdminAuthenticated } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const todosTotal = await query('SELECT COUNT(*) FROM todos');
    const todosDone = await query('SELECT COUNT(*) FROM todos WHERE done = true');
    const diaryCount = await query('SELECT COUNT(*) FROM diary_entries');
    const goalsData = await query('SELECT AVG(progress) as avg_progress, COUNT(*) as total FROM goals');
    const messagesCount = await query('SELECT COUNT(*) FROM contact_messages');

    return NextResponse.json({
      todos: {
        total: parseInt(todosTotal.rows[0].count, 10),
        done: parseInt(todosDone.rows[0].count, 10),
      },
      diary: {
        total: parseInt(diaryCount.rows[0].count, 10),
      },
      goals: {
        total: parseInt(goalsData.rows[0].total, 10),
        avgProgress: Math.round(parseFloat(goalsData.rows[0].avg_progress) || 0),
      },
      messages: {
        total: parseInt(messagesCount.rows[0].count, 10),
      },
    });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
