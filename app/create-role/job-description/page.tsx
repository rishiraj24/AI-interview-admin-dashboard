"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function JobDescriptionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth(); // Get user from auth context
  const selectedRole = searchParams.get("role");
  const [description, setDescription] = useState("");
  const [placeholderText, setPlaceholderText] = useState("");

  useEffect(() => {
    if (selectedRole) {
      setPlaceholderText(`Write a comprehensive job description for ${selectedRole}...

Include:
• Job overview and responsibilities
• Required skills and qualifications
• Preferred qualifications
• Company culture and benefits
• Any specific requirements`);
    } else {
      setPlaceholderText(`Write a comprehensive job description...

Include:
• Job overview and responsibilities
• Required skills and qualifications
• Preferred qualifications
• Company culture and benefits
• Any specific requirements`);
    }
  }, [selectedRole]);

  const handleContinue = () => {
    if (description.trim()) {
      // Get HR info from authenticated user
      const hrName = user?.displayName || user?.email?.split('@')[0] || "HR User";
      const hrEmail = user?.email || "hr@company.com";
      
      // Create URL parameters with all job information
      const params = new URLSearchParams({
        jobRole: selectedRole || "Unknown Role",
        jobDescription: description,
        hrName: hrName,
        hrEmail: hrEmail
      });
      router.push(`/upload-resumes?${params.toString()}`);
    }
  };

  const handleBack = () => {
    router.push("/create-newJob_Role");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">
              AI Alterview
            </h1>
          </div>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="rounded-3xl border-2 border-gray-200">
            <CardContent className="p-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">
                {selectedRole
                  ? `Job Description - ${selectedRole}`
                  : "Job Description"}
              </h2>

              <div className="relative">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Job Description <span className="text-red-500">*</span>
                </h3>
                <Textarea
                  placeholder={placeholderText}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[500px] text-base leading-relaxed resize-none border-2 border-gray-300 rounded-2xl p-6 focus:border-blue-500 focus:ring-0"
                />{" "}
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-gray-500">
                    <div>{description.length} characters</div>
                    {!description.trim() && (
                      <div className="text-red-500 mt-1">
                        Please fill the job description
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handleContinue}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-xl"
                    disabled={!description.trim()}
                  >
                    Continue to Resume Upload →
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
