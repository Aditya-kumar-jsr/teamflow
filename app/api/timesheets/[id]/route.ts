import { NextResponse } from 'next/server';
import { TimeRow, updateTimeRow } from '../../_lib/store';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = (await request.json()) as Partial<Pick<TimeRow, 'project' | 'task' | 'code' | 'hours'>>;
  return NextResponse.json(updateTimeRow(Number(params.id), body));
}
