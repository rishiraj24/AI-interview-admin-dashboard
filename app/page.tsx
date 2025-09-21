"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Users } from "lucide-react"
import { auth, provider } from "@/lib/firebase"
import { signInWithPopup } from "firebase/auth"
import { setCookie } from "nookies" // for authToken cookie
import { writeUserData } from "@/lib/dbhelper"

export default function LoginPage() {
  const router = useRouter()

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider)
    const user = result.user;
    const token = await user.getIdToken()

    // ✅ Set token as cookie for middleware auth
    setCookie(null, "authToken", token, {
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    })

    await writeUserData(user.uid, user.displayName || "", user.email || "");

    console.log("User logged in and saved:", user);
    
    router.push("/dashboard")
    } 
     catch (err) {
      console.error("Google Auth Error:", err)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Background Image with Fallback Gradient */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-blue-900 via-slate-800 to-indigo-900 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/workspace-bg.jpg'), linear-gradient(135deg, #1e3a8a 0%, #334155 50%, #312e81 100%)",
        }}
      >
        {/* Subtle overlay for better readability */}
        <div className="absolute inset-0 bg-black bg-opacity-30"></div>
      </div>
      
      {/* Login Card - positioned above background */}
      <Card className="relative z-10 w-full max-w-md backdrop-blur-sm bg-white/95 shadow-2xl border-0">
        <CardContent className="p-12">
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Users className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Alterview</h1>
            <p className="text-gray-600 text-sm">One Platform. All Perspectives</p>
          </div>

          <Button
            onClick={handleGoogleLogin}
            className="w-full bg-red-500 hover:bg-red-600 shadow-lg transition-all duration-200 hover:shadow-xl"
          >
            Sign in with Google →
          </Button>

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              Need help? Contact{" "}
              <a
                href="mailto:support@alterview.ai"
                className="text-blue-600 hover:text-blue-500"
              >
                support@alterview.ai
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
