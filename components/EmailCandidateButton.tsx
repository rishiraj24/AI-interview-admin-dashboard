"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useGmailAuth } from "@/app/context/GmailAuthContext";

interface Props {
  candidateName: string;
  candidateEmail: string;
  hrName: string;
  jobId: string;
  parsedText: string;
  matchedSkills: string[];
  score: number;
  interviewLink: string;
}

export default function EmailCandidateButton({
  candidateName,
  candidateEmail,
  hrName,
  jobId,
  parsedText,
  matchedSkills,
  score,
  interviewLink,
}: Props) {
  const [isSent, setIsSent] = useState(false);
  const [isSimulated, setIsSimulated] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { isAuthorized, authorizeGmail, getTokens } = useGmailAuth();

  const handleClick = async () => {
    setLoading(true);

    // Check if we're in development mode
    const isDevMode = localStorage.getItem('gmail_dev_mode') === 'true';

    // If not authorized and not in dev mode, prompt for Gmail authorization
    if (!isAuthorized && !isDevMode) {
      toast({
        title: "Gmail Authorization Required",
        description: "Redirecting to Google to enable email sending...",
      });
      await authorizeGmail();
      setLoading(false);
      return;
    }

    try {
      // Get authentication tokens from context (may be dev tokens)
      const { accessToken, refreshToken } = getTokens();

      // Send email using the API
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: candidateEmail,
          candidateName,
          hrName,
          accessToken: accessToken || undefined,
          refreshToken: refreshToken || undefined,
          jobRoleId: jobId,
          resumeText: parsedText,
          interviewLink,
        }),
      });

      const result = await response.json();
      
      console.log("📧 EmailCandidateButton - API Response:", {
        responseOk: response.ok,
        emailSent: result.emailSent,
        developmentMode: result.developmentMode,
        message: result.message
      });

      if (response.ok && result.emailSent === true) {
        // Email was actually sent
        setIsSent(true);
        setIsSimulated(false);
        
        toast({
          title: "✅ Email Sent Successfully",
          description: `Real interview invitation sent to ${candidateName}`,
        });
        
        console.log("📧 Email successfully sent:", result);
      } else if (response.ok && result.emailSent === false) {
        // Email was simulated or failed
        setIsSent(false);
        setIsSimulated(result.developmentMode || false);
        
        if (result.developmentMode) {
          toast({
            title: "⚠️ Email Simulated (Development Mode)",
            description: `Interview invitation simulated for ${candidateName} - No real email sent`,
            variant: "default"
          });
        } else {
          toast({
            title: "❌ Email Failed to Send",
            description: `Failed to send real email to ${candidateName}: ${result.error || result.message}`,
            variant: "destructive"
          });
        }
        
        console.log("📧 Email not actually sent:", result.simulationDetails || result);
      } else {
        // Unexpected response
        throw new Error(result.message || result.error || "Unexpected response from email API");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Failed to Send Email",
        description: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleClick}
        disabled={loading}
        className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-all duration-200 ${
          isSent
            ? "bg-green-100 text-green-800 cursor-not-allowed"
            : isSimulated
            ? "bg-yellow-100 text-yellow-800 cursor-default"
            : loading
            ? "bg-gray-100 text-gray-600 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md active:scale-95"
        }`}
        title={
          isSent 
            ? "Email successfully sent via Gmail" 
            : isSimulated
            ? "Email was simulated - no real email sent"
            : loading 
            ? "Processing..." 
            : isAuthorized 
            ? "Attempt to send real email via Gmail" 
            : "Will simulate email sending (Development Mode)"
        }
      >
        <Send className={`w-4 h-4 ${loading ? "animate-pulse" : ""}`} />
        <span className="text-sm">
          {loading
            ? "Processing..."
            : isSent
            ? "Email Sent ✅"
            : isSimulated
            ? "Simulated ⚠️"
            : isAuthorized 
            ? "Send Email" 
            : "Simulate Email"}
        </span>
      </button>
    </div>
  );
}
