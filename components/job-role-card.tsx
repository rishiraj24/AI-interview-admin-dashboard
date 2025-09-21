"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Users } from "lucide-react"

interface JobRole {
  id: number
  title: string
  createdDate: string
  resumesScanned: number
  topMatches: number
  jobDescription: string
  resumeAnalysis: string
  interviews: string
  overallProgress: number
}

interface JobRoleCardProps {
  role: JobRole
  index: number
}

export function JobRoleCard({ role, index }: JobRoleCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Done":
        return "text-green-600"
      case "In Progress":
        return "text-blue-600"
      case "Not Started":
        return "text-gray-500"
      default:
        return "text-gray-500"
    }
  }

  const getStatusDot = (status: string) => {
    switch (status) {
      case "Done":
        return "bg-green-500"
      case "In Progress":
        return "bg-blue-500"
      case "Not Started":
        return "bg-gray-400"
      default:
        return "bg-gray-400"
    }
  }

  const handleOpenRole = () => {
    window.location.href = "/candidate-results"
  }

  return (
    <Card
      className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer hover:border-blue-500 hover:border-2 rounded-3xl ${
        isHovered ? "shadow-lg" : ""
      }`}
      style={{
        animationDelay: `${index * 100}ms`,
        animation: "fadeInUp 0.6s ease-out forwards",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-8">
        <div className="flex items-center mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-3">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{role.title}</h3>
            <p className="text-sm text-gray-500">Created {role.createdDate}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{role.resumesScanned}</div>
            <div className="text-sm text-gray-500">Resumes Scanned</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{role.topMatches}</div>
            <div className="text-sm text-gray-500">Top Matches</div>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${getStatusDot(role.jobDescription)}`} />
              <span className="text-sm text-gray-700">Job Description</span>
            </div>
            <span className={`text-sm font-medium ${getStatusColor(role.jobDescription)}`}>{role.jobDescription}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${getStatusDot(role.resumeAnalysis)}`} />
              <span className="text-sm text-gray-700">Resume Analysis</span>
            </div>
            <span className={`text-sm font-medium ${getStatusColor(role.resumeAnalysis)}`}>{role.resumeAnalysis}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${getStatusDot(role.interviews)}`} />
              <span className="text-sm text-gray-700">Interviews</span>
            </div>
            <span className={`text-sm font-medium ${getStatusColor(role.interviews)}`}>{role.interviews}</span>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-bold text-gray-900">{role.overallProgress}%</span>
          </div>
          <Progress value={role.overallProgress} className="h-2" />
        </div>

        <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleOpenRole}>
          Open Role
        </Button>
      </CardContent>
    </Card>
  )
}
