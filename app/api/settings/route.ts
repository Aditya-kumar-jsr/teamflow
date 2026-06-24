import { NextResponse } from 'next/server';
import { updateSettings, WorkspaceSettings } from '../_lib/store';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request) {
  const body = (await request.json()) as Partial<WorkspaceSettings>;
  return NextResponse.json(updateSettings(body));
}
