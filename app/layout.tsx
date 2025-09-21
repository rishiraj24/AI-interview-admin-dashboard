import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/app/context/AuthContext"
import { GmailAuthProvider } from "@/app/context/GmailAuthContext"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AI Alterview - HR Dashboard",
  description: "One Platform. All Perspectives",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <GmailAuthProvider>
            {children}
          </GmailAuthProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
}
