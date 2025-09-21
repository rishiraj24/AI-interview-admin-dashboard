// middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Define routes that require authentication
const PROTECTED_PATHS = [
  "/dashboard",
  "/candidate-results", 
  "/create-role",
  "/upload-resumes",
  "/processing"
]

// Define routes that don't require login
const PUBLIC_PATHS = ["/", "/favicon.ico", "/api", "/_next", "/assets"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the current path is protected
  const isProtected = PROTECTED_PATHS.some((path) =>
    pathname === path || pathname.startsWith(path + "/")
  )

  // If not a protected route, allow access
  if (!isProtected) {
    return NextResponse.next()
  }

  // Check for Firebase token cookie
  const token = request.cookies.get("authToken")?.value

  // If protected route and no token, redirect to login page (/)
  if (isProtected && !token) {
    console.log(`Unauthorized access attempt to: ${pathname}`)
    return NextResponse.redirect(new URL("/", request.url))
  }

  // If authenticated, allow access to protected route
  return NextResponse.next()
}

export const config = {
  // Apply middleware to all paths except _next static assets, images, and API routes
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
}
