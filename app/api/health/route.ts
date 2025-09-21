import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Test environment variables
    const googleApiKey = process.env.GOOGLE_API_KEY;
    const hasValidKey = googleApiKey && googleApiKey.startsWith("AIza");

    return NextResponse.json({
      status: "OK",
      environment: {
        hasGoogleApiKey: !!googleApiKey,
        isValidGoogleApiKey: hasValidKey,
        keyPrefix: googleApiKey
          ? googleApiKey.substring(0, 10) + "..."
          : "Not set",
      },
      pythonScripts: {
        status: "Available",
        fallbackMode: !hasValidKey,
      },
      message: hasValidKey
        ? "All systems ready for AI analysis"
        : "Running in fallback mode - mock data will be used until valid Google AI API key is configured",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Health check failed", details: error },
      { status: 500 }
    );
  }
}
