"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, Briefcase, Plus } from "lucide-react"

interface JobRole {
  id: string
  title: string
  isPopular: boolean
}

const popularJobRoles: JobRole[] = [
  { id: "ai-engineer", title: "AI Engineer", isPopular: true },
  { id: "software-engineer", title: "Software Engineer", isPopular: true },
  { id: "product-manager", title: "Product Manager", isPopular: true },
  { id: "data-scientist", title: "Data Scientist", isPopular: true },
  { id: "frontend-developer", title: "Frontend Developer", isPopular: true },
  { id: "backend-developer", title: "Backend Developer", isPopular: true },
  { id: "devops-engineer", title: "DevOps Engineer", isPopular: true },
  { id: "ui-ux-designer", title: "UI/UX Designer", isPopular: true },
]

const customRoleExamples = [
  "Growth Hacker",
  "Blockchain Developer", 
  "AR/VR Engineer",
  "Technical Writer"
]

export default function CreateNewJobRolePage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredRoles, setFilteredRoles] = useState(popularJobRoles)

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim() === "") {
      setFilteredRoles(popularJobRoles)
    } else {
      const filtered = popularJobRoles.filter(role =>
        role.title.toLowerCase().includes(query.toLowerCase())
      )
      setFilteredRoles(filtered)
    }
  }

  const handleRoleSelect = (roleTitle: string) => {
    // Navigate directly to job description page with the selected role
    router.push(`/create-role/job-description?role=${encodeURIComponent(roleTitle)}`)
  }

  const handleCustomRole = () => {
    // Navigate directly to job description page for custom role creation
    router.push("/create-role/job-description")
  }

  const handleBack = () => {
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Button variant="ghost" size="sm" onClick={handleBack} className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Role Templates
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">AI Alterview</h1>
          </div>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="mb-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Create New Job Role</h2>
            <p className="text-gray-600 text-lg">Select an existing role or create a custom one to get started</p>
          </div>

          {/* Search Bar */}
          <div className="mb-8">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search for job roles (e.g., AI Engineer, Product Manager, etc.)"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 py-3 text-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Popular Job Roles */}
            <div className="lg:col-span-2">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Popular Job Roles</h3>
              <div className="space-y-3">
                {filteredRoles.map((role) => (
                  <Card
                    key={role.id}
                    className="cursor-pointer hover:shadow-md transition-shadow duration-200 border-gray-200 hover:border-blue-300"
                    onClick={() => handleRoleSelect(role.title)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
                            <Briefcase className="w-5 h-5 text-gray-600" />
                          </div>
                          <span className="text-lg font-medium text-gray-900">{role.title}</span>
                        </div>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
                          Popular
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {filteredRoles.length === 0 && searchQuery && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No roles found matching "{searchQuery}"</p>
                    <Button 
                      onClick={handleCustomRole}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Create Custom Role Instead
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Create Custom Role */}
            <div className="lg:col-span-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Create Custom Role</h3>
              <Card className="border-dashed border-2 border-gray-300 hover:border-blue-400 transition-colors duration-200">
                <CardContent className="p-6 text-center">
                  <div className="mb-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Plus className="w-6 h-6 text-gray-600" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">Don't see the role you're looking for?</h4>
                    <p className="text-gray-600 text-sm mb-4">Create a custom job role.</p>
                  </div>
                  
                  <Button 
                    onClick={handleCustomRole}
                    className="w-full bg-blue-600 hover:bg-blue-700 mb-4"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Custom Role
                  </Button>
                  
                  <div className="mt-6">
                    <p className="text-sm text-gray-500 mb-3">Examples of custom roles:</p>
                    <div className="flex flex-wrap gap-2">
                      {customRoleExamples.map((example, index) => (
                        <Badge 
                          key={index} 
                          variant="outline" 
                          className="text-xs cursor-pointer hover:bg-gray-50"
                          onClick={() => handleRoleSelect(example)}
                        >
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
