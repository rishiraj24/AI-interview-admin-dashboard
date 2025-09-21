// This file is deprecated - email functionality moved to /api/send-email route
// to avoid googleapis import issues in client-side code

export interface SendEmailProps {
  to: string;
  candidateName: string;
  hrName: string;
  accessToken: string;
  refreshToken: string;
  jobRoleId: string;
  resumeText: string;
  interviewLink: string;
}

// Deprecated: Use /api/send-email API route instead
export async function sendInterviewEmail(props: SendEmailProps) {
  throw new Error(
    "This function is deprecated. Use /api/send-email API route instead."
  );
}
