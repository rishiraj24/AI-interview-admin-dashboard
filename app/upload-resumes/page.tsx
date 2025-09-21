"use client"

import React, { useCallback, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, X, ArrowLeft } from "lucide-react"

export default function UploadResumesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)

  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)

  // Get job information from URL parameters (passed from job description page)
  const jobRole = searchParams.get("jobRole") || ""
  const jobDescription = searchParams.get("jobDescription") || ""
  const hrName = searchParams.get("hrName") || ""
  const hrEmail = searchParams.get("hrEmail") || ""

  // Debug log to help troubleshoot
  console.log("Upload-resumes page URL parameters:", {
    jobRole,
    jobDescription: jobDescription.substring(0, 100) + "...",
    hrName,
    hrEmail
  })

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files) {
      const newFiles = Array.from(e.dataTransfer.files)
      setFiles((prev) => [...prev, ...newFiles])
    }
  }, [])

  const handleFileSelect = () => {
    inputRef.current?.click()
  }

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setFiles((prev) => [...prev, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const startProcessing = async () => {
    if (files.length === 0) return
    
    if (!jobRole || !jobDescription) {
      console.error("Missing job information:", { jobRole, jobDescription })
      alert(`Missing job information. Please go back and complete the job description.\n\nMissing: ${!jobRole ? 'Job Role ' : ''}${!jobDescription ? 'Job Description ' : ''}`)
      return
    }

    setUploading(true)
    try {
      // Process each resume using the API with job information from URL
      for (const file of files) {
        const formData = new FormData()
        formData.append('resume', file)
        formData.append('jobRole', jobRole)
        formData.append('jobDescription', jobDescription)
        formData.append('hrName', hrName)
        formData.append('hrEmail', hrEmail)
        
        console.log('Sending resume for analysis with job role:', jobRole)
        
        const response = await fetch('/api/resume-analyser', {
          method: 'POST',
          body: formData
        })
        
        let responseData;
        const responseText = await response.text();
        
        try {
          responseData = JSON.parse(responseText);
        } catch (jsonError) {
          console.error('Failed to parse API response as JSON:', jsonError);
          console.error('Raw response:', responseText);
          throw new Error(`Invalid JSON response from API: ${responseText.substring(0, 200)}...`);
        }
        
        if (!response.ok) {
          console.error('Resume analysis failed:', responseData);
          throw new Error(`Resume analysis failed: ${response.status} - ${responseData.error || responseData.details || 'Unknown error'}`);
        }
        
        console.log('Resume processed successfully for job role:', jobRole, responseData);
      }
      
      // Navigate to processing page with job information
      const params = new URLSearchParams({
        jobRole: jobRole,
        jobDescription: jobDescription,
        hrName: hrName,
        hrEmail: hrEmail
      })
      
      router.push(`/processing?${params.toString()}`)
    } catch (err) {
      console.error("Resume processing failed", err)
      
      const errorMessage = err instanceof Error ? err.message : String(err);
      alert(`Resume processing failed: ${errorMessage}`)
      
      // Try navigation fallback anyway to show partial results
      try {
        const params = new URLSearchParams({
          jobRole: jobRole,
          jobDescription: jobDescription,
          hrName: hrName,
          hrEmail: hrEmail
        })
        window.location.href = `/processing?${params.toString()}`
      } catch (navError) {
        console.error("Navigation fallback failed:", navError)
        alert("Processing completed but navigation failed. Please check the candidate results manually.")
      }
    } finally {
      setUploading(false)
    }
  }

  const handleBack = () => {
    try {
      // Go back to job description page with the current role
      router.push(`/create-role/job-description?role=${encodeURIComponent(jobRole)}`)
    } catch (error) {
      console.error("Router error in handleBack:", error)
      window.location.href = "/create-role/job-description"
    }
  }

  return (
    <div className="min-h-screen p-8 max-w-3xl mx-auto">
      <div className="flex items-center space-x-2 mb-6">
        <ArrowLeft className="cursor-pointer" onClick={handleBack} />
        <h1 className="text-xl font-semibold">Upload Candidate Resumes</h1>
      </div>

      {/* Job Information Display */}
      {jobRole && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-900">Selected Job Role: {jobRole}</h3>
          {hrName && <p className="text-sm text-blue-700">HR: {hrName}</p>}
        </div>
      )}

      {/* Missing Information Warning */}
      {!jobRole && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-medium text-red-900">⚠️ Missing Job Information</h3>
          <p className="text-sm text-red-700">
            Please go back to the job description page and complete the job description.
          </p>
          <Button onClick={handleBack} className="mt-2 text-sm">
            Go Back to Job Description
          </Button>
        </div>
      )}

      <Card
        className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors cursor-pointer mb-6"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={handleFileSelect}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.doc,.docx"
          ref={inputRef}
          onChange={onFileInputChange}
          style={{ display: "none" }}
        />
        <CardContent className="p-12 text-center flex flex-col items-center justify-center space-y-4">
          <Upload className="w-8 h-8 text-blue-500" />
          <p className="text-sm text-gray-600">
            Drag and drop PDF/DOC files here, or click to browse
          </p>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <div className="space-y-3 mb-6">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-white rounded-lg border"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center mr-3">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} kB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                className="text-gray-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Button
        onClick={startProcessing}
        disabled={uploading || files.length === 0}
        className="w-full"
      >
        {uploading ? "Uploading..." : "Analyze Resumes"}
      </Button>
    </div>
  );
}
