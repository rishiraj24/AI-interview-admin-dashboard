import { NextResponse } from "next/server";
import { fetchCandidates } from "@/lib/dbhelper";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const jobRole = url.searchParams.get("jobRole");
    const status = url.searchParams.get("status") as any;

    console.log("Candidates API called with jobRole:", jobRole, "status:", status);

    // First, get all candidates to debug what's in the database
    const allCandidates = await fetchCandidates({});
    console.log("Total candidates in database:", allCandidates.length);
    
    if (allCandidates.length > 0) {
      console.log("Sample candidate appliedRole values:", allCandidates.slice(0, 5).map(c => ({
        id: c.id,
        appliedRole: c.appliedRole,
        fullName: c.fullName,
        hasAnalysisData: !!c.analysisData
      })));
    }

    // If searching for "Unknown Role", try to get candidates without the role filter
    let candidates;
    if (!jobRole || jobRole === "Unknown Role") {
      console.log("No specific job role provided, returning all analyzed candidates");
      candidates = allCandidates.filter(c => c.analysisData);
    } else {
      // Try exact match first
      candidates = await fetchCandidates({
        appliedRole: jobRole,
        status: status || undefined,
      });
      
      // If no exact matches and we have candidates, try partial matching
      if (candidates.length === 0 && allCandidates.length > 0) {
        console.log("No exact matches, trying partial matching for:", jobRole);
        candidates = allCandidates.filter(c => 
          c.analysisData && (
            c.appliedRole?.toLowerCase().includes(jobRole.toLowerCase()) ||
            jobRole.toLowerCase().includes(c.appliedRole?.toLowerCase() || '')
          )
        );
        console.log("Partial matches found:", candidates.length);
      }
    }

    console.log("Final filtered candidates count:", candidates.length);

    return NextResponse.json({ candidates });
  } catch (error) {
    console.error("Error fetching candidates:", error);
    return NextResponse.json(
      { error: "Failed to fetch candidates" },
      { status: 500 }
    );
  }
}
