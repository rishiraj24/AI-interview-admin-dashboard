import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto"; // Use Node.js built-in instead of uuid
import { addCandidate } from "@/lib/dbhelper";

export const dynamic = "force-dynamic"; // Ensures SSR

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File; // Changed from "file" to "resume"
    const jobRole = formData.get("jobRole") as string;
    const jobDescription = formData.get("jobDescription") as string;
    const hrName = formData.get("hrName") as string;
    const hrEmail = formData.get("hrEmail") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No resume file uploaded" },
        { status: 400 }
      );
    }

    if (!jobRole || !jobDescription) {
      return NextResponse.json(
        { error: "Job role and description are required" },
        { status: 400 }
      );
    }

    // Save file temporarily
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const tempDir = path.join(process.cwd(), "tmp");
    const tempFilename = `${randomUUID()}-${file.name}`;
    const tempFilePath = path.join(tempDir, tempFilename);

    // Use the provided job description directly from the HR input
    console.log("Using job description:", jobDescription.substring(0, 100) + "...");

    const jdTempPath = path.join(tempDir, `jd-${randomUUID()}.txt`);

    // Ensure tmp folder exists
    await fs.mkdir(tempDir, { recursive: true });
    await fs.writeFile(tempFilePath, buffer);
    await fs.writeFile(jdTempPath, jobDescription);

    // Spawn Python process with correct path
    const pythonCommand = "python";
    const scriptPath = path.join(
      process.cwd(),
      "Scripts",
      "resume-parser.py"
    );
    console.log(
      "Executing Python script:",
      pythonCommand,
      scriptPath,
      tempFilePath,
      jdTempPath
    );

    const pythonProcess = spawn(pythonCommand, [
      scriptPath,
      tempFilePath,
      jdTempPath,
    ]);

    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    const exitCode: number = await new Promise((resolve, reject) => {
      pythonProcess.on("close", resolve);
      pythonProcess.on("error", (err) => {
        console.error("Python process error:", err);
        reject(err);
      });
    });

    // Clean up temp files
    try {
      await fs.unlink(tempFilePath);
      await fs.unlink(jdTempPath);
    } catch (cleanupError) {
      console.warn("Cleanup error:", cleanupError);
    }

    if (exitCode !== 0) {
      console.error("Python script failed:");
      console.error("Exit code:", exitCode);
      console.error("Python stderr:", errorOutput);
      console.error("Python stdout:", output);
      
      // Try to return a fallback result instead of complete failure
      const fallbackResult = {
        personal_info: {
          name: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
          email: `candidate-${randomUUID().substring(0, 8)}@extracted.resume`,
          location: "Unknown",
        },
        matching_skills: ["General Skills"],
        missing_skills: ["Specific Requirements"],
        top_overlapping_skills: ["General Skills"],
        candidate_summary: "Resume processing failed. Manual review required.",
        overall_score: 50,
        score_breakdown: {
          technical_skills_score: 50,
          experience_relevance_score: 50,
          career_progression_score: 50,
          additional_skills_score: 50,
          innovation_score: 50,
        },
        recommendations: "Manual review required due to processing error",
      };

      // Save fallback data to database
      try {
        const candidateData = {
          fullName: fallbackResult.personal_info.name,
          email: fallbackResult.personal_info.email,
          phone: "",
          appliedRole: jobRole || "Unknown Position",
          skills: fallbackResult.matching_skills,
          experienceYears: 0,
          education: {
            degree: "",
            institute: "",
          },
          resumeUrl: "",
          status: "applied" as const,
          analysisData: {
            matchScore: fallbackResult.overall_score,
            matchingSkills: fallbackResult.matching_skills,
            missingSkills: fallbackResult.missing_skills,
            topOverlappingSkills: fallbackResult.top_overlapping_skills,
            candidateSummary: fallbackResult.candidate_summary,
            scoreBreakdown: fallbackResult.score_breakdown,
            recommendations: fallbackResult.recommendations,
            location: fallbackResult.personal_info.location,
            analysisTimestamp: new Date().toISOString(),
            originalFileName: file.name,
            jobDescriptionUsed: jobRole,
            hrName: hrName,
            hrEmail: hrEmail,
            processingError: true,
            errorDetails: errorOutput || "Python script failed"
          },
        };

        const candidateId = await addCandidate(candidateData);

        return NextResponse.json({
          success: true,
          result: fallbackResult,
          candidateId: candidateId,
          message: "Resume processed with fallback analysis due to processing error",
          warning: "AI analysis failed, manual review recommended",
        });
      } catch (dbError) {
        console.error("Database error with fallback:", dbError);
      }

      return NextResponse.json(
        {
          error: "AI analysis failed",
          details: errorOutput || "Python script failed with no error output",
          success: false,
        },
        { status: 500 }
      );
    }

    console.log(
      "Python script completed successfully. Output length:",
      output.length
    );
    console.log("First 200 chars of output:", output.substring(0, 200));

    try {
      // Parse JSON response from Python output with better error handling
      const outputTrim = output.trim();
      console.log("Raw Python output (first 500 chars):", outputTrim.substring(0, 500));
      console.log("Raw Python output (last 500 chars):", outputTrim.substring(Math.max(0, outputTrim.length - 500)));
      
      if (!outputTrim) {
        console.error("Empty output from Python script");
        throw new Error("Empty output from Python script");
      }

      // Check if output looks like valid JSON
      if (!outputTrim.startsWith("{") && !outputTrim.startsWith("[")) {
        console.error("Output doesn't look like valid JSON. First 100 chars:", outputTrim.substring(0, 100));
        throw new Error("Invalid JSON format from Python script - doesn't start with { or [");
      }

      let analysisResult;
      try {
        analysisResult = JSON.parse(outputTrim);
      } catch (jsonError) {
        console.error("Initial JSON parse failed:", jsonError);
        console.log("Attempting to clean output and parse again...");
        
        // Try to find the JSON part if there's extra output
        const jsonStartIndex = outputTrim.indexOf('{');
        const jsonEndIndex = outputTrim.lastIndexOf('}');
        
        if (jsonStartIndex !== -1 && jsonEndIndex !== -1 && jsonEndIndex > jsonStartIndex) {
          const jsonPart = outputTrim.substring(jsonStartIndex, jsonEndIndex + 1);
          console.log("Extracted JSON part (first 200 chars):", jsonPart.substring(0, 200));
          
          try {
            analysisResult = JSON.parse(jsonPart);
            console.log("Successfully parsed extracted JSON");
          } catch (extractedJsonError) {
            console.error("Failed to parse extracted JSON:", extractedJsonError);
            throw new Error(`JSON parsing failed: ${jsonError instanceof Error ? jsonError.message : String(jsonError)}`);
          }
        } else {
          throw new Error(`JSON parsing failed and no valid JSON structure found: ${jsonError instanceof Error ? jsonError.message : String(jsonError)}`);
        }
      }

      console.log("Parsed analysis result keys:", Object.keys(analysisResult));
      console.log("Has personal_info:", !!analysisResult.personal_info);
      console.log("Has overall_score:", !!analysisResult.overall_score);
      console.log("Overall score value:", analysisResult.overall_score);

      // Validate that we have the expected structure (more flexible validation)
      if (!analysisResult.personal_info) {
        throw new Error("Missing personal_info in analysis result");
      }

      // If overall_score is missing but we have score_breakdown, calculate it
      if (!analysisResult.overall_score && analysisResult.score_breakdown) {
        const scores = analysisResult.score_breakdown;
        const individualScores = [
          scores.technical_skills_score || 0,
          scores.experience_relevance_score || 0,
          scores.career_progression_score || 0,
          scores.additional_skills_score || 0,
          scores.innovation_score || 0
        ].filter(score => score > 0);
        
        if (individualScores.length > 0) {
          analysisResult.overall_score = Math.round(
            individualScores.reduce((sum, score) => sum + score, 0) / individualScores.length
          );
          console.log("Calculated overall_score:", analysisResult.overall_score);
        } else {
          analysisResult.overall_score = 60; // Default fallback
        }
      }

      // Final validation
      if (!analysisResult.overall_score) {
        analysisResult.overall_score = 60; // Fallback score
        console.log("Using fallback overall_score:", analysisResult.overall_score);
      }

      // Store candidate in database with analysis results
      const timestamp = new Date().toISOString();

      // Ensure we have a valid email (prevent duplicates with random emails)
      const candidateEmail =
        analysisResult.personal_info?.email &&
        analysisResult.personal_info.email !== "unknown@example.com"
          ? analysisResult.personal_info.email
          : `candidate-${randomUUID().substring(0, 8)}@extracted.resume`;

      const candidateData = {
        fullName: analysisResult.personal_info?.name || "Unknown Candidate",
        email: candidateEmail,
        phone: "", // Not extracted from resume yet
        appliedRole: jobRole || "Unknown Position",
        skills: analysisResult.matching_skills || [],
        experienceYears: 0, // Could be extracted from resume text
        education: {
          degree: "", // Could be extracted
          institute: "",
          // Remove undefined graduationYear to avoid Firebase error
        },
        resumeUrl: "", // Could store the uploaded file URL
        status: "applied" as const,
        // Additional analysis data (we'll store this as a custom field)
        analysisData: {
          matchScore: analysisResult.overall_score || 0,
          matchingSkills: analysisResult.matching_skills || [],
          missingSkills: analysisResult.missing_skills || [],
          topOverlappingSkills: analysisResult.top_overlapping_skills || [],
          candidateSummary: analysisResult.candidate_summary || "",
          scoreBreakdown: analysisResult.score_breakdown || {},
          recommendations: analysisResult.recommendations || "",
          location: analysisResult.personal_info?.location || "Unknown",
          analysisTimestamp: timestamp,
          originalFileName: file.name,
          jobDescriptionUsed: jobRole,
          hrName: hrName,
          hrEmail: hrEmail,
        },
      };

      const candidateId = await addCandidate(candidateData);

      return NextResponse.json({
        success: true,
        result: analysisResult,
        candidateId: candidateId,
        message: "Candidate analyzed and stored successfully",
      });
    } catch (parseError: unknown) {
      console.error("JSON parse error:", parseError, "Raw output:", output);
      console.error(
        "Output length:",
        output.length,
        "First 200 chars:",
        output.substring(0, 200)
      );

      // Return a fallback response instead of failing
      const fallbackResult = {
        personal_info: {
          name: "Unknown Candidate",
          email: "unknown@example.com",
          location: "Unknown",
        },
        matching_skills: ["General Skills"],
        missing_skills: ["Specific Requirements"],
        top_overlapping_skills: ["General Skills"],
        candidate_summary:
          "Resume processed but detailed analysis failed. Manual review recommended.",
        overall_score: 60,
        score_breakdown: {
          technical_skills_score: 60,
          experience_relevance_score: 60,
          career_progression_score: 60,
          additional_skills_score: 60,
          innovation_score: 60,
        },
        recommendations: "Manual review required due to analysis parsing error",
      };

      // Still try to save to database with fallback data
      try {
        const candidateData = {
          fullName: fallbackResult.personal_info.name,
          email: fallbackResult.personal_info.email,
          phone: "",
          appliedRole: jobRole || "Unknown Position",
          skills: fallbackResult.matching_skills,
          experienceYears: 0,
          education: {
            degree: "",
            institute: "",
          },
          resumeUrl: "",
          status: "applied" as const,
          analysisData: {
            matchScore: fallbackResult.overall_score,
            matchingSkills: fallbackResult.matching_skills,
            missingSkills: fallbackResult.missing_skills,
            topOverlappingSkills: fallbackResult.top_overlapping_skills,
            candidateSummary: fallbackResult.candidate_summary,
            scoreBreakdown: fallbackResult.score_breakdown,
            recommendations: fallbackResult.recommendations,
            location: fallbackResult.personal_info.location,
          },
        };

        const candidateId = await addCandidate(candidateData);

        return NextResponse.json({
          success: true,
          result: fallbackResult,
          candidateId: candidateId,
          message: "Resume processed with fallback analysis",
          warning: "Detailed AI analysis failed, manual review recommended",
        });
      } catch (dbError) {
        console.error("Database error with fallback:", dbError);
      }

      return NextResponse.json(
        {
          error: "Failed to parse analysis result",
          details: `Parse error: ${
            parseError instanceof Error
              ? parseError.message
              : String(parseError)
          }. Output: ${output.substring(0, 500)}`,
          success: false,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Server error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      {
        error: "Server error",
        details: errorMessage,
        success: false,
      },
      { status: 500 }
    );
  }
}
