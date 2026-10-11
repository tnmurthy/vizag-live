import { NextResponse } from 'next/server';
import { computePanchang } from '@/lib/panchang';

export const runtime = 'edge';

export async function GET() {
  const panchang = computePanchang();
  return NextResponse.json(panchang, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
