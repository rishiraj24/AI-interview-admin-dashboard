// app/api/auth/gmail/route.ts
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET(req: NextRequest) {
  try {
    // Check if we have Gmail credentials
    if (!process.env.GMAIL_CLIENT_ID || !process.env.GMAIL_CLIENT_SECRET || 
        process.env.GMAIL_CLIENT_ID === 'your_gmail_client_id_here' ||
        process.env.GMAIL_CLIENT_SECRET === 'your_gmail_client_secret_here') {
      
      console.log("❌ Gmail OAuth credentials not configured properly");
      console.log("📋 To enable real email sending, follow these steps:");
      console.log("1. Go to https://console.cloud.google.com/");
      console.log("2. Enable Gmail API for your project");
      console.log("3. Create OAuth 2.0 credentials (Web application)");
      console.log("4. Add http://localhost:3000/api/auth/gmail/callback as redirect URI");
      console.log("5. Update .env file with real GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET");
      console.log("6. See GMAIL_API_SETUP.md for detailed instructions");
      
      // For development, we'll simulate a successful OAuth flow
      const developmentUrl = new URL("/candidate-results", req.url);
      developmentUrl.searchParams.set("gmail_success", "true");
      developmentUrl.searchParams.set("dev_mode", "true");
      developmentUrl.searchParams.set("access_token", "dev_token_" + Date.now());
      
      return NextResponse.json({
        authUrl: developmentUrl.toString(),
        message: "Gmail API not configured - using simulation mode",
        developmentMode: true,
        setupRequired: true,
        instructions: {
          step1: "Go to Google Cloud Console (https://console.cloud.google.com/)",
          step2: "Enable Gmail API for your project", 
          step3: "Create OAuth 2.0 credentials (Web application type)",
          step4: "Add http://localhost:3000/api/auth/gmail/callback as authorized redirect URI",
          step5: "Update .env file with real GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET",
          step6: "Restart development server (npm run dev)",
          detailedGuide: "See GMAIL_API_SETUP.md for complete setup instructions"
        }
      });
    }

    const oAuth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URI || 'http://localhost:3000/api/auth/gmail/callback'
    );

    // Generate the OAuth URL for Gmail permissions
    const authUrl = oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: ['https://www.googleapis.com/auth/gmail.send'],
      prompt: 'consent'
    });

    return NextResponse.json({
      authUrl,
      message: "Visit the auth URL to grant Gmail permissions",
      instructions: "After authorization, you'll be redirected back with tokens",
      developmentMode: false
    });

  } catch (error) {
    console.error("Gmail OAuth error:", error);
    return NextResponse.json({
      error: "OAuth setup failed",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
