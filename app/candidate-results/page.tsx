"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  MapPin,
  Calendar,
  Send,
  LogOut,
  ChevronDown,
  ChevronUp,
  Flame,
  Mail,
  CheckCircle,
} from "lucide-react";
import { destroyCookie } from "nookies";
import EmailCandidateButton from "@/components/EmailCandidateButton";
import { useGmailAuth } from "@/app/context/GmailAuthContext";

// Updated candidate type to match database structure
interface CandidateDisplay {
  id: string;
  name: string;
  initials: string;
  email: string;
  location: string;
  experience: string;
  matchScore: number;
  rank: string;
  topSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  description: string;
  priority: "high" | "medium" | "low";
}

export default function CandidateResultsPage() {
  const [expandedCandidate, setExpandedCandidate] = useState<string | null>(
    null
  );
  const [candidates, setCandidates] = useState<CandidateDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const { isAuthorized, authorizeGmail, revokeAuthorization } = useGmailAuth();
  
  // Get all job information from URL parameters
  const urlJobRole = searchParams.get("jobRole");
  const urlJobDescription = searchParams.get("jobDescription");
  const urlHrName = searchParams.get("hrName");
  const urlHrEmail = searchParams.get("hrEmail");

  // Try to get from stored values if URL params are missing
  const [jobRole, setJobRole] = useState(urlJobRole || "Unknown Role");
  const [jobDescription, setJobDescription] = useState(urlJobDescription || "");
  const [hrName, setHrName] = useState(urlHrName || "");
  const [hrEmail, setHrEmail] = useState(urlHrEmail || "");

  // Handle case where URL parameters might be missing after OAuth redirect
  useEffect(() => {
    // If we're missing essential parameters, try to restore from stored URL
    if ((jobRole === "Unknown Role" || !jobDescription) && typeof window !== 'undefined') {
      const storedUrl = localStorage.getItem('gmail_redirect_back_url');
      if (storedUrl) {
        try {
          // Extract parameters from the stored URL
          const storedUrlObj = new URL(storedUrl);
          const storedJobRole = storedUrlObj.searchParams.get("jobRole");
          const storedJobDescription = storedUrlObj.searchParams.get("jobDescription");
          const storedHrName = storedUrlObj.searchParams.get("hrName");
          const storedHrEmail = storedUrlObj.searchParams.get("hrEmail");
          
          if (storedJobRole && storedJobDescription) {
            console.log("Restoring job parameters from stored URL:", {
              jobRole: storedJobRole,
              jobDescription: storedJobDescription.substring(0, 50) + "..."
            });
            
            // Update state with restored values
            setJobRole(storedJobRole);
            setJobDescription(storedJobDescription);
            if (storedHrName) setHrName(storedHrName);
            if (storedHrEmail) setHrEmail(storedHrEmail);
            
            // Update URL with restored parameters
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.set("jobRole", storedJobRole);
            currentUrl.searchParams.set("jobDescription", storedJobDescription);
            if (storedHrName) currentUrl.searchParams.set("hrName", storedHrName);
            if (storedHrEmail) currentUrl.searchParams.set("hrEmail", storedHrEmail);
            
            window.history.replaceState({}, document.title, currentUrl.toString());
            
            // Clean up stored URL
            localStorage.removeItem('gmail_redirect_back_url');
          }
        } catch (error) {
          console.error("Error restoring URL parameters:", error);
        }
      }
    }
  }, []);

  // Update state when URL parameters change
  useEffect(() => {
    if (urlJobRole && urlJobRole !== jobRole) setJobRole(urlJobRole);
    if (urlJobDescription && urlJobDescription !== jobDescription) setJobDescription(urlJobDescription);
    if (urlHrName && urlHrName !== hrName) setHrName(urlHrName);
    if (urlHrEmail && urlHrEmail !== hrEmail) setHrEmail(urlHrEmail);
  }, [urlJobRole, urlJobDescription, urlHrName, urlHrEmail]);

  // Fetch candidates from API
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `/api/candidates?jobRole=${encodeURIComponent(jobRole)}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch candidates");
        }

        const data = await response.json();
        
        console.log("Candidate API Response:", data);
        console.log("Number of candidates fetched:", data.candidates?.length || 0);
        console.log("Job role being searched:", jobRole);

        // Transform database candidates to display format
        const transformedCandidates: CandidateDisplay[] = data.candidates
          .filter((candidate: any) => {
            console.log("Candidate data:", candidate);
            console.log("Has analysisData:", !!candidate.analysisData);
            return candidate.analysisData;
          }) // Only show analyzed candidates
          .map((candidate: any, index: number) => {
            const analysisData = candidate.analysisData;
            const name = candidate.fullName || "Unknown Candidate";
            const initials = name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase();

            return {
              id: candidate.id,
              name: name,
              initials: initials,
              email: candidate.email,
              location: analysisData?.location || "Unknown",
              experience: candidate.experienceYears
                ? `${candidate.experienceYears} years`
                : "Unknown",
              matchScore: analysisData?.matchScore || 0,
              rank: `#${index + 1}`,
              topSkills: analysisData?.topOverlappingSkills?.slice(0, 3) || [],
              matchedSkills: analysisData?.matchingSkills || [],
              missingSkills: analysisData?.missingSkills || [],
              description:
                analysisData?.candidateSummary || "No description available",
              priority:
                analysisData?.matchScore >= 85
                  ? "high"
                  : analysisData?.matchScore >= 70
                  ? "medium"
                  : "low",
            };
          })
          .sort(
            (a: CandidateDisplay, b: CandidateDisplay) =>
              b.matchScore - a.matchScore
          ); // Sort by match score descending

        setCandidates(transformedCandidates);
        setError(null);
        
        console.log("Final transformed candidates:", transformedCandidates);
        console.log("Number of candidates after transformation:", transformedCandidates.length);
      } catch (err) {
        console.error("Error fetching candidates:", err);
        setError("Failed to load candidates");
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, [jobRole]);

  const handleLogout = () => {
    // Clear the auth token cookie
    destroyCookie(null, "authToken", { path: "/" });
    // Redirect to login page
    window.location.href = "/";
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-green-600";
    if (score >= 70) return "text-orange-600";
    return "text-red-600";
  };

  const getInitialsColor = (rank: string) => {
    switch (rank) {
      case "#1":
        return "bg-blue-100 text-blue-600";
      case "#2":
        return "bg-blue-100 text-blue-600";
      case "#3":
        return "bg-purple-100 text-purple-600";
      case "#4":
        return "bg-purple-100 text-purple-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const toggleExpanded = (candidateId: string) => {
    setExpandedCandidate(
      expandedCandidate === candidateId ? null : candidateId
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              AI Alterview
            </h1>
            <span className="text-gray-400 ml-2">/ {jobRole}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log out
          </Button>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Candidate Results
            </h2>
            {loading ? (
              <p className="text-gray-600">Loading candidates...</p>
            ) : error ? (
              <p className="text-red-600">{error}</p>
            ) : (
              <p className="text-gray-600">
                Found <strong>{candidates.length} candidates</strong> for{" "}
                <strong>{jobRole}</strong> • Sorted by best match
              </p>
            )}
          </div>

          {/* Gmail Authorization Section */}
          <div className="mb-8">
            <Card className={`p-4 ${isAuthorized ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {isAuthorized ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800">Gmail Ready</p>
                        <p className="text-sm text-green-600">Gmail authorization active - emails will be attempted via Gmail API</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Mail className="w-5 h-5 text-yellow-600" />
                      <div>
                        <p className="font-medium text-yellow-800">Email Simulation Mode</p>
                        <p className="text-sm text-yellow-600">
                          Set up Gmail API credentials to send real emails. See <code>GMAIL_API_SETUP.md</code> for instructions.
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex space-x-2">
                  {isAuthorized ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={revokeAuthorization}
                      className="text-green-700 border-green-300 hover:bg-green-100"
                    >
                      Switch to Simulation
                    </Button>
                  ) : (
                    <Button
                      onClick={authorizeGmail}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Setup Gmail API
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {!loading && !error && candidates.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Candidates Found
              </h3>
              <p className="text-gray-600 mb-4">
                No analyzed candidates found for job role: <strong>{jobRole}</strong>
              </p>
              <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                <p><strong>Debugging Info:</strong></p>
                <p>Job Role: {jobRole || "Not provided"}</p>
                <p>Check browser console for detailed logs</p>
              </div>
            </div>
          )}

          {!loading && !error && candidates.length > 0 && (
            <>
              <div className="grid grid-cols-4 gap-6 mb-12">
                <Card className="text-center p-6">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {candidates.filter((c) => c.matchScore >= 85).length}
                  </div>
                  <div className="text-sm text-gray-500">Excellent Match</div>
                </Card>
                <Card className="text-center p-6">
                  <div className="text-3xl font-bold text-orange-600 mb-2">
                    {
                      candidates.filter(
                        (c) => c.matchScore >= 70 && c.matchScore < 85
                      ).length
                    }
                  </div>
                  <div className="text-sm text-gray-500">Good Match</div>
                </Card>
                <Card className="text-center p-6">
                  <div className="text-3xl font-bold text-gray-400 mb-2">
                    {candidates.filter((c) => c.matchScore < 70).length}
                  </div>
                  <div className="text-sm text-gray-500">Needs Review</div>
                </Card>
                <Card className="text-center p-6">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {candidates.length}
                  </div>
                  <div className="text-sm text-gray-500">Total Candidates</div>
                </Card>
              </div>

              {candidates.length > 0 && (
                <p className="text-lg text-gray-900 mb-8 font-medium">
                  Click on any candidate to view details
                </p>
              )}
            </>
          )}

          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          )}

          {error && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          )}

          {!loading && !error && candidates.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">
                No candidates found for this role.
              </p>
              <p className="text-sm text-gray-500">
                Upload some resumes to see analysis results here.
              </p>
            </div>
          )}

          <div className="space-y-6">
            {candidates.map((candidate) => (
              <Card key={candidate.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div
                    className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpanded(candidate.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-sm font-medium text-gray-500 w-8">
                          {candidate.rank}
                        </div>
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${getInitialsColor(
                            candidate.rank
                          )}`}
                        >
                          <span className="text-lg font-semibold">
                            {candidate.initials}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {candidate.name}
                          </h3>
                          <div className="flex items-center text-sm text-gray-500 space-x-4">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {candidate.location}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {candidate.experience}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <div className="text-sm text-gray-500 mb-1">
                            Top Skills
                          </div>
                          <div className="flex flex-wrap gap-1 justify-center max-w-48">
                            {candidate.topSkills.slice(0, 3).map((skill) => (
                              <Badge
                                key={skill}
                                className="bg-green-100 text-green-800 text-xs px-2 py-1"
                              >
                                {skill}
                              </Badge>
                            ))}
                            {candidate.topSkills.length > 3 && (
                              <Badge className="bg-green-100 text-green-800 text-xs px-2 py-1">
                                +{candidate.topSkills.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="text-sm text-gray-500 mb-1">
                            Match Score
                          </div>
                          <div
                            className={`text-3xl font-bold ${getScoreColor(
                              candidate.matchScore
                            )}`}
                          >
                            {candidate.matchScore}%
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="text-sm text-gray-600 mb-2">
                            {candidate.email}
                          </div>
                          <div className="flex items-center space-x-2">
                            <select className="text-sm border border-gray-300 rounded px-2 py-1 text-gray-600">
                              <option>Time</option>
                            </select>
                            <EmailCandidateButton
                              candidateName={candidate.name}
                              candidateEmail={candidate.email}
                              hrName={hrName || "HR Manager"}
                              jobId={jobRole}
                              parsedText={candidate.description}
                              matchedSkills={candidate.matchedSkills}
                              score={candidate.matchScore}
                              interviewLink="https://ai-interview-platform.com/interview"
                            />
                            {candidate.priority === "high" && (
                              <Flame className="w-5 h-5 text-orange-500" />
                            )}
                            {expandedCandidate === candidate.id ? (
                              <ChevronUp className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {expandedCandidate === candidate.id && (
                    <div className="border-t border-gray-200 p-6 bg-gray-50">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="text-center">
                          <div className="relative inline-flex items-center justify-center w-32 h-32 mb-4">
                            <svg className="w-32 h-32 transform -rotate-90">
                              <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="none"
                                className="text-gray-200"
                              />
                              <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 56}`}
                                strokeDashoffset={`${
                                  2 *
                                  Math.PI *
                                  56 *
                                  (1 - candidate.matchScore / 100)
                                }`}
                                className="text-green-500"
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-3xl font-bold text-green-600">
                                {candidate.matchScore}%
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-600 text-sm leading-relaxed max-w-md mx-auto">
                            {candidate.description}
                          </p>
                        </div>

                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center mb-3">
                              <div className="w-5 h-5 bg-green-100 rounded flex items-center justify-center mr-2">
                                <svg
                                  className="w-3 h-3 text-green-600"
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
                              <h4 className="font-semibold text-gray-900">
                                Matched Skills
                              </h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {candidate.matchedSkills.map((skill) => (
                                <Badge
                                  key={skill}
                                  className="bg-green-100 text-green-800 hover:bg-green-100"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center mb-3">
                              <div className="w-5 h-5 bg-red-100 rounded flex items-center justify-center mr-2">
                                <svg
                                  className="w-3 h-3 text-red-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                              </div>
                              <h4 className="font-semibold text-gray-900">
                                Missing Skills
                              </h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {candidate.missingSkills.map((skill) => (
                                <Badge
                                  key={skill}
                                  className="bg-red-100 text-red-800 hover:bg-red-100"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
