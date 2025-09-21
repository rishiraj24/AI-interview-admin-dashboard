"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FileText, Zap, Users } from "lucide-react";

export default function ProcessingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  // Get job information from URL parameters
  const jobRole = searchParams.get("jobRole") || "Unknown Role";
  const jobDescription = searchParams.get("jobDescription") || "";
  const hrName = searchParams.get("hrName") || "";
  const hrEmail = searchParams.get("hrEmail") || "";

  const steps = [
    {
      icon: FileText,
      title: "Parsing Resumes",
      description: "Extracting skills, experience, and qualifications",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      icon: Zap,
      title: "AI Analysis",
      description: "Scoring candidates based on job requirements",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      icon: Users,
      title: "Ranking",
      description: "Sorting candidates by best match",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            // Pass all job information to candidate results
            const params = new URLSearchParams({
              jobRole: jobRole,
              jobDescription: jobDescription,
              hrName: hrName,
              hrEmail: hrEmail
            });
            router.push(`/candidate-results?${params.toString()}`);
          }, 1000);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(stepTimer);
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              AI Alterview
            </h1>
            <span className="text-gray-400 ml-2">/ abc</span>
          </div>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-12">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              AI Processing in Progress
            </h2>
            <p className="text-gray-600 text-lg">
              Our AI is analyzing resumes and matching candidates to your job
              requirements
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index <= currentStep;
              const isCompleted = index < currentStep;

              return (
                <Card
                  key={index}
                  className={`transition-all duration-500 ${
                    isActive ? "ring-2 ring-blue-200" : ""
                  }`}
                >
                  <CardContent className="p-8 text-center">
                    <div
                      className={`w-16 h-16 ${
                        isActive ? step.bgColor : "bg-gray-100"
                      } rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-500`}
                    >
                      <Icon
                        className={`w-8 h-8 ${
                          isActive ? step.color : "text-gray-400"
                        } transition-colors duration-500`}
                      />
                    </div>
                    <h3
                      className={`text-lg font-semibold mb-2 transition-colors duration-500 ${
                        isActive ? "text-gray-900" : "text-gray-500"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`text-sm transition-colors duration-500 ${
                        isActive ? "text-gray-600" : "text-gray-400"
                      }`}
                    >
                      {step.description}
                    </p>
                    {isCompleted && (
                      <div className="mt-3">
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-700">
                  • Analyzing candidate skills and experience...
                </span>
                <span className="text-sm font-medium text-blue-600">
                  Processing
                </span>
              </div>
              <Progress value={progress} className="h-3 mb-4" />
              <p className="text-sm text-gray-500">
                This usually takes 2-3 minutes. We'll automatically redirect you
                when complete.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
