import { NextRequest, NextResponse } from "next/server"
import { github, fetchGitHubData } from "@/lib/github"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get("code")
  const state = searchParams.get("state")

  // Get OAuth state from cookies
  const cookieStore = await cookies()
  const storedState = cookieStore.get("github_oauth_state")?.value
  const codeVerifier = cookieStore.get("github_code_verifier")?.value

  // Clean up cookies
  cookieStore.delete("github_oauth_state")
  cookieStore.delete("github_code_verifier")

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL("/onboarding/github?error=invalid_state", request.url))
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID!,
        client_secret: process.env.GITHUB_CLIENT_SECRET!,
        code,
        code_verifier: codeVerifier!,
      }),
    })

    const tokenData = await tokenResponse.json()
    
    if (!tokenData.access_token) {
      throw new Error("Failed to get access token")
    }

    // Fetch GitHub data
    const githubData = await fetchGitHubData(tokenData.access_token)

    // Store GitHub data temporarily (in practice, you'd store this in the database)
    // For now, we'll pass it via a temporary cookie
    cookieStore.set("github_data", JSON.stringify(githubData), {
      path: "/",
      maxAge: 300, // 5 minutes
      httpOnly: true,
      sameSite: "lax",
    })

    // Redirect back to GitHub page
    return NextResponse.redirect(new URL("/onboarding/github?success=true", request.url))

  } catch (error) {
    console.error("GitHub OAuth error:", error)
    return NextResponse.redirect(new URL("/onboarding/github?error=oauth_failed", request.url))
  }
}
