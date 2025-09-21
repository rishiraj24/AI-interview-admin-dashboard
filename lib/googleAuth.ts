// lib/googleAuth.ts
import { google } from 'googleapis';

export const oAuth2Client = new google.auth.OAuth2(
  process.env.NEXT_PUBLIC_GMAIL_CLIENT_ID,
  process.env.NEXT_PUBLIC_GMAIL_CLIENT_SECRET,
  'http://localhost:3000/api/auth/callback' // update for production
);
