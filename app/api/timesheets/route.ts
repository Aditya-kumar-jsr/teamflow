import { NextResponse } from 'next/server';
import { addTimeRow, getSnapshot } from '../_lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getSnapshot());
}

export async function POST() {
  return NextResponse.json(addTimeRow(), { status: 201 });
}
