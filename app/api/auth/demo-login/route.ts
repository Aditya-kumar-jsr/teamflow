import { NextResponse } from 'next/server';
import { getSnapshot } from '../../_lib/store';

export const dynamic = 'force-dynamic';

export async function POST() {
  return NextResponse.json(getSnapshot());
}
