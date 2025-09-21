"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { LogOut, Plus } from "lucide-react";
import { JobRoleCard } from "@/components/job-role-card";
import { destroyCookie } from "nookies";

const jobRoles = [
  {
    id: 1,
    title: "AI Engineer",
    createdDate: "Jul 25",
    resumesScanned: 40,
    topMatches: 4,
    jobDescription: "Done",
    resumeAnalysis: "Done",
    interviews: "In Progress",
    overallProgress: 83,
  },
  {
    id: 2,
    title: "Product Manager",
    createdDate: "Jul 22",
    resumesScanned: 28,
    topMatches: 8,
    jobDescription: "Done",
    resumeAnalysis: "Done",
    interviews: "In Progress",
    overallProgress: 94,
  },
  {
    id: 3,
    title: "UX Designer",
    createdDate: "Jul 20",
    resumesScanned: 35,
    topMatches: 12,
    jobDescription: "Done",
    resumeAnalysis: "Done",
    interviews: "Done",
    overallProgress: 100,
  },
  {
    id: 4,
    title: "Frontend Developer",
    createdDate: "Jul 18",
    resumesScanned: 52,
    topMatches: 7,
    jobDescription: "Done",
    resumeAnalysis: "Done",
    interviews: "In Progress",
    overallProgress: 87,
  },
  {
    id: 5,
    title: "Marketing Manager",
    createdDate: "Jul 15",
    resumesScanned: 29,
    topMatches: 3,
    jobDescription: "Done",
    resumeAnalysis: "In Progress",
    interviews: "Not Started",
    overallProgress: 58,
  },
  {
    id: 6,
    title: "Sales Representative",
    createdDate: "Jul 12",
    resumesScanned: 18,
    topMatches: 6,
    jobDescription: "Done",
    resumeAnalysis: "Done",
    interviews: "In Progress",
    overallProgress: 75,
  },
];

export default function DashboardPage() {
  const router = useRouter();

  // ✅ Auth check – redirect to login if not authenticated
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/"); // redirect to home/login
      }
    });
    return () => unsubscribe();
  }, [router]);

  // 🔓 Logout
  const handleLogout = async () => {
    await signOut(auth);

    destroyCookie(null, "authToken", { path: "/" });

    router.push("/");
  };

  const handleCreateRole = () => {
    router.push("/create-newJob_Role");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">AI Alterview</h1>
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
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Select a Job Role
          </h2>
          <p className="text-gray-600 mb-4">
            Choose from existing role templates or create a new one
          </p>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleCreateRole}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Role
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {jobRoles.map((role, index) => (
            <JobRoleCard key={role.id} role={role} index={index} />
          ))}
        </div>
      </main>
    </div>
  );
}
