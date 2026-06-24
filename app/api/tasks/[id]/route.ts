import { NextResponse } from 'next/server';
import { Status, updateTask } from '../../_lib/store';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = (await request.json()) as { status?: Status };
  if (!body.status) {
    return NextResponse.json({ message: 'status is required' }, { status: 400 });
  }
  return NextResponse.json(updateTask(Number(params.id), body.status));
}
