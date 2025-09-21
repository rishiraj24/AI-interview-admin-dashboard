// app/api/send-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

interface SendEmailRequest {
  to: string;
  candidateName: string;
  hrName: string;
  accessToken?: string;
  refreshToken?: string;
  jobRoleId: string;
  resumeText: string;
  interviewLink: string;
}

export async function POST(req: NextRequest) {
  try {
    const {
      to,
      candidateName,
      hrName,
      jobRoleId,
      resumeText,
      interviewLink,
      accessToken,
      refreshToken,
    }: SendEmailRequest = await req.json();

    // Check if Gmail credentials are configured properly
    const hasGmailCreds = 
      process.env.GMAIL_CLIENT_ID && 
      process.env.GMAIL_CLIENT_SECRET && 
      process.env.GMAIL_CLIENT_ID !== 'your_gmail_client_id_here' &&
      process.env.GMAIL_CLIENT_SECRET !== 'your_gmail_client_secret_here' &&
      accessToken && 
      refreshToken &&
      !accessToken.startsWith('dev_token_'); // Check if it's not a dev token

    // Development mode - log email instead of sending
    if (!hasGmailCreds || accessToken?.startsWith('dev_token_')) {
      const emailDetails = {
        to,
        candidateName,
        hrName,
        jobRoleId,
        interviewLink,
        subject: `Interview Invitation - ${jobRoleId}`,
        body: `Dear ${candidateName},

Thank you for your interest in the ${jobRoleId} position at our company.

We have reviewed your resume and would like to invite you to participate in our AI-powered interview process.

Please click the following link to start your interview:
${interviewLink}

Best regards,
${hrName}
HR Team`,
        timestamp: new Date().toISOString(),
      };

      console.log("=== DEVELOPMENT MODE EMAIL SIMULATION ===");
      console.log("📧 EMAIL DETAILS (NOT ACTUALLY SENT):", emailDetails);
      console.log("========================================");
      
      return NextResponse.json({
        success: true, // Keep success true so response.ok is true
        message: `Email simulated for ${candidateName} - No real email sent (Development Mode)`,
        developmentMode: true,
        emailSent: false, // This is the key flag - email was NOT actually sent
        simulationDetails: emailDetails
      });
    }

    if (hasGmailCreds) {
      // Use Gmail API if credentials are available
      try {
        const oAuth2Client = new google.auth.OAuth2(
          process.env.GMAIL_CLIENT_ID,
          process.env.GMAIL_CLIENT_SECRET,
          process.env.GMAIL_REDIRECT_URI
        );

        oAuth2Client.setCredentials({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

        const emailContent = `Dear ${candidateName},

Thank you for your interest in the ${jobRoleId} position at our company.

We have reviewed your resume and would like to invite you to participate in our AI-powered interview process.

Please click the following link to start your interview:
${interviewLink}

Best regards,
${hrName}
HR Team`;

        const message = [
          `To: ${to}`,
          `Subject: Interview Invitation - ${jobRoleId}`,
          "",
          emailContent,
        ].join("\n");

        const encodedMessage = Buffer.from(message)
          .toString("base64")
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");

        const response = await gmail.users.messages.send({
          userId: "me",
          requestBody: {
            raw: encodedMessage,
          },
        });

        // Verify the email was actually sent by checking the response
        if (response.data && response.data.id) {
          console.log(`✅ Email successfully sent to ${to} with message ID: ${response.data.id}`);
          
          return NextResponse.json({
            success: true,
            messageId: response.data.id,
            message: `Email successfully sent to ${candidateName}`,
            emailSent: true,
            developmentMode: false
          });
        } else {
          throw new Error("Gmail API returned no message ID - email may not have been sent");
        }

      } catch (gmailError) {
        console.error("Gmail API error:", gmailError);
        
        // Fallback to simulation if Gmail fails
        return NextResponse.json({
          success: true, // Keep HTTP 200 but indicate email wasn't sent
          message: `Failed to send real email to ${candidateName}: ${gmailError instanceof Error ? gmailError.message : String(gmailError)}`,
          emailSent: false,
          developmentMode: true,
          error: "Gmail API failed - using simulation mode"
        });
      }
    } else {
      // This should not happen as we check hasGmailCreds above, but just in case
      console.log("📧 FALLBACK: No valid Gmail credentials");
      
      return NextResponse.json({
        success: true, // Keep HTTP 200 but indicate email wasn't sent
        message: `Cannot send email to ${candidateName} - Gmail not configured`,
        emailSent: false,
        developmentMode: true,
        error: "Gmail credentials not configured"
      });
    }
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      {
        error: "Failed to send email",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
