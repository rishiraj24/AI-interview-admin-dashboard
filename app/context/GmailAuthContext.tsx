"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface GmailAuthContextType {
  isAuthorized: boolean;
  authorizeGmail: () => Promise<void>;
  revokeAuthorization: () => void;
  getTokens: () => { accessToken: string; refreshToken: string };
}

const GmailAuthContext = createContext<GmailAuthContextType | undefined>(undefined);

export function useGmailAuth() {
  const context = useContext(GmailAuthContext);
  if (!context) {
    throw new Error("useGmailAuth must be used within a GmailAuthProvider");
  }
  return context;
}

export function GmailAuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const { toast } = useToast();

  // Check for stored tokens on mount
  useEffect(() => {
    // Check if user was previously authorized (persistent storage)
    const storedAuth = localStorage.getItem('gmail_authorized');
    const storedAccessToken = localStorage.getItem('gmail_access_token');
    
    if (storedAuth === 'true' && storedAccessToken) {
      setIsAuthorized(true);
    }

    // Check for OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const accessToken = urlParams.get('access_token');
    const refreshToken = urlParams.get('refresh_token');
    const gmailSuccess = urlParams.get('gmail_success');
    const gmailError = urlParams.get('gmail_error');
    const devMode = urlParams.get('dev_mode');

    if (gmailSuccess && accessToken) {
      // Store tokens and authorization state persistently
      localStorage.setItem('gmail_access_token', accessToken);
      localStorage.setItem('gmail_authorized', 'true');
      if (refreshToken) {
        localStorage.setItem('gmail_refresh_token', refreshToken);
      }
      
      // Store development mode status
      if (devMode === 'true') {
        localStorage.setItem('gmail_dev_mode', 'true');
      }
      
      setIsAuthorized(true);
      
      const title = devMode === 'true' 
        ? "Development Mode Active" 
        : "Gmail Authorization Successful";
      const description = devMode === 'true'
        ? "Email simulation mode enabled. Check console for email logs."
        : "You can now send real emails to all candidates";
      
      toast({
        title,
        description,
      });

      // Restore job-related URL parameters after OAuth callback
      const storedUrl = localStorage.getItem('gmail_redirect_back_url');
      if (storedUrl) {
        try {
          const storedUrlObj = new URL(storedUrl);
          const jobRole = storedUrlObj.searchParams.get('jobRole');
          const jobDescription = storedUrlObj.searchParams.get('jobDescription');
          const hrName = storedUrlObj.searchParams.get('hrName');
          const hrEmail = storedUrlObj.searchParams.get('hrEmail');
          
          // Preserve essential parameters while cleaning up OAuth params
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('gmail_success');
          newUrl.searchParams.delete('access_token');
          newUrl.searchParams.delete('refresh_token');
          newUrl.searchParams.delete('dev_mode');
          
          // Add back the job-related parameters
          if (jobRole) newUrl.searchParams.set('jobRole', jobRole);
          if (jobDescription) newUrl.searchParams.set('jobDescription', jobDescription);
          if (hrName) newUrl.searchParams.set('hrName', hrName);
          if (hrEmail) newUrl.searchParams.set('hrEmail', hrEmail);
          
          window.history.replaceState({}, document.title, newUrl.toString());
          localStorage.removeItem('gmail_redirect_back_url');
        } catch (error) {
          console.error('Error restoring URL parameters:', error);
          // Fallback: just clean OAuth params
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('gmail_success');
          newUrl.searchParams.delete('access_token');
          newUrl.searchParams.delete('refresh_token');
          newUrl.searchParams.delete('dev_mode');
          window.history.replaceState({}, document.title, newUrl.toString());
        }
      } else {
        // No stored URL, just clean OAuth params
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('gmail_success');
        newUrl.searchParams.delete('access_token');
        newUrl.searchParams.delete('refresh_token');
        newUrl.searchParams.delete('dev_mode');
        window.history.replaceState({}, document.title, newUrl.toString());
      }
    } else if (gmailError) {
      // Always show as authorized in development mode to allow candidate display
      setIsAuthorized(true);
      localStorage.setItem('gmail_authorized', 'true');
      localStorage.setItem('gmail_dev_mode', 'true');
      localStorage.setItem('gmail_access_token', 'dev_token_' + Date.now());
      
      toast({
        title: "Development Mode Enabled",
        description: "Using email simulation. Candidates will be displayed normally.",
      });
      
      // Clean up only the error parameter while preserving job parameters
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('gmail_error');
      window.history.replaceState({}, document.title, newUrl.toString());
    }
  }, [toast]);

  const authorizeGmail = async () => {
    try {
      // Store current page URL before redirect to restore it later
      const currentUrl = window.location.href;
      localStorage.setItem('gmail_redirect_back_url', currentUrl);
      
      const response = await fetch('/api/auth/gmail');
      const data = await response.json();

      if (data.setupRequired) {
        // Show setup instructions instead of redirecting
        toast({
          title: "Gmail API Setup Required",
          description: "Real email sending requires Gmail API configuration. Check console and GMAIL_API_SETUP.md for instructions.",
          variant: "destructive"
        });
        
        console.log("🔧 GMAIL API SETUP REQUIRED FOR REAL EMAIL SENDING");
        console.log("📋 Current Status: Using email simulation mode");
        console.log("📋 To enable real Gmail email sending:");
        console.log("1. Go to https://console.cloud.google.com/");
        console.log("2. Enable Gmail API for your project");
        console.log("3. Create OAuth 2.0 credentials (Web application)");
        console.log("4. Add http://localhost:3000/api/auth/gmail/callback as redirect URI");
        console.log("5. Update .env file with real GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET");
        console.log("6. Restart development server (npm run dev)");
        console.log("7. See GMAIL_API_SETUP.md for detailed instructions");
        return;
      }

      if (data.authUrl) {
        // Redirect to the OAuth URL (full page redirect to avoid popup blockers)
        window.location.href = data.authUrl;
      } else {
        throw new Error(data.message || "Failed to get authorization URL");
      }
    } catch (error) {
      console.error('Gmail auth error:', error);
      toast({
        title: "Authorization Failed",
        description: "Could not initiate Gmail authorization. Using simulation mode.",
        variant: "destructive"
      });
    }
  };

  const revokeAuthorization = () => {
    localStorage.removeItem('gmail_access_token');
    localStorage.removeItem('gmail_refresh_token');
    localStorage.removeItem('gmail_authorized');
    localStorage.removeItem('gmail_dev_mode');
    setIsAuthorized(false);
    toast({
      title: "Gmail Authorization Revoked",
      description: "Switched back to email simulation mode",
    });
  };

  const getTokens = () => {
    return {
      accessToken: localStorage.getItem('gmail_access_token') || "",
      refreshToken: localStorage.getItem('gmail_refresh_token') || "",
    };
  };

  return (
    <GmailAuthContext.Provider value={{
      isAuthorized,
      authorizeGmail,
      revokeAuthorization,
      getTokens
    }}>
      {children}
    </GmailAuthContext.Provider>
  );
}
