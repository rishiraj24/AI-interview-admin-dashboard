// app/api/auth/callback/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { oAuth2Client } from '@/lib/googleAuth';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');

  if (!code) return NextResponse.json({ error: 'No code found' }, { status: 400 });

  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);

  // ⚠️ Store these tokens securely (DB or session)
  console.log('OAuth Tokens:', tokens);

  return NextResponse.redirect('http://localhost:3000/dashboard');
}
