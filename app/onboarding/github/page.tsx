"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"

export default function GitHubPage() {
  const router = useRouter()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [githubData, setGithubData] = useState<any>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [onboardingData, setOnboardingData] = useState<{ slug: string; theme: string } | null>(null)

  useEffect(() => {
    const cookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("onboarding="))
    
    if (cookie) {
      try {
        const data = JSON.parse(decodeURIComponent(cookie.split("=")[1]))
        setOnboardingData(data)
      } catch (error) {
        router.push("/onboarding")
      }
    } else {
      router.push("/onboarding")
    }
  }, [router])

  const connectGitHub = async () => {
    if (!onboardingData) return

    setIsConnecting(true)
    try {
      // Generate OAuth state
      const state = Math.random().toString(36).substring(2, 15)
      const codeVerifier = Math.random().toString(36).substring(2, 15)
      
      // Store OAuth state in cookies
      document.cookie = `github_oauth_state=${state}; path=/; max-age=600; SameSite=Lax`
      document.cookie = `github_code_verifier=${codeVerifier}; path=/; max-age=600; SameSite=Lax`

      // Redirect to GitHub OAuth
      const authUrl = new URL("https://github.com/login/oauth/authorize")
      authUrl.searchParams.set("client_id", process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || "")
      authUrl.searchParams.set("redirect_uri", `${window.location.origin}/api/auth/github/callback`)
      authUrl.searchParams.set("scope", "user:email user:public_repo")
      authUrl.searchParams.set("state", state)

      window.location.href = authUrl.toString()
    } catch (error) {
      setError("Failed to connect to GitHub")
      setIsConnecting(false)
    }
  }

  const handlePhotoUpload = async () => {
    if (!photoFile || !onboardingData) return

    setIsUploading(true)
    setError("")
    setUploadProgress(0)

    const xhr = new XMLHttpRequest()
    
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener("load", () => {
      if (xhr.status === 200) {
        setUploadProgress(100)
        setTimeout(() => {
          // For development, use subdomain format; for production, use the actual domain
          const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
          if (isDevelopment) {
            // For local development, navigate to the subdomain URL
            window.location.href = `http://${onboardingData.slug}.localhost:3000`
          } else {
            window.location.href = `https://${onboardingData.slug}.portfolios.dev`
          }
        }, 1000)
      } else {
        setError("Photo upload failed")
        setIsUploading(false)
      }
    })

    xhr.addEventListener("error", () => {
      setError("Network error. Please try again.")
      setIsUploading(false)
    })

    const formData = new FormData()
    formData.append("file", photoFile)
    formData.append("slug", onboardingData.slug)

    xhr.open("POST", "/api/photo")
    xhr.send(formData)
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const validTypes = ["image/jpeg", "image/png", "image/webp"]
      if (validTypes.includes(file.type) && file.size <= 5 * 1024 * 1024) {
        setPhotoFile(file)
        setError("")
      } else {
        setError("Please upload a valid image (JPEG, PNG, or WebP) under 5MB")
      }
    }
  }

  const resizeImage = (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")!
      const img = new Image()

      img.onload = () => {
        let { width, height } = img
        const maxSize = 800

        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = (height * maxSize) / width
            width = maxSize
          } else {
            width = (width * maxSize) / height
            height = maxSize
          }
        }

        canvas.width = maxSize
        canvas.height = maxSize
        const size = Math.min(width, height)
        const x = (width - size) / 2
        const y = (height - size) / 2

        ctx.drawImage(img, x, y, size, size, 0, 0, maxSize, maxSize)

        canvas.toBlob((blob) => {
        if (blob) resolve(blob)
      }, "image/jpeg", 0.8)
      }

      img.src = URL.createObjectURL(file)
    })
  }

  const skipForNow = () => {
    if (onboardingData) {
      // For development, use subdomain format; for production, use the actual domain
      const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
      if (isDevelopment) {
        // For local development, navigate to the subdomain URL
        window.location.href = `http://${onboardingData.slug}.localhost:3000`
      } else {
        window.location.href = `https://${onboardingData.slug}.portfolios.dev`
      }
    }
  }

  if (!onboardingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Connect GitHub</CardTitle>
            <CardDescription>
              Step 3 of 3: Optional - Add your GitHub data and profile photo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* GitHub Connection */}
            {!githubData ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl mb-4">🐙</div>
                  <p className="text-sm text-gray-600 mb-4">
                    Connect your GitHub to showcase your repositories and contributions
                  </p>
                </div>
                
                <Button
                  onClick={connectGitHub}
                  disabled={isConnecting}
                  className="w-full"
                  variant="outline"
                >
                  {isConnecting ? "Connecting..." : "Connect GitHub"}
                </Button>
                
                <Button
                  onClick={skipForNow}
                  variant="ghost"
                  className="w-full"
                >
                  Skip for now
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* GitHub Success */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-700">
                    <span className="text-xl">✓</span>
                    <span className="font-medium">GitHub connected successfully!</span>
                  </div>
                  <div className="mt-2 text-sm text-green-600">
                    {(githubData as any)?.login} • {(githubData as any)?.publicRepos} repos
                  </div>
                </div>

                {/* Photo Upload */}
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl mb-2">📷</div>
                    <p className="text-sm text-gray-600">
                      Add a profile photo (optional)
                    </p>
                  </div>
                  
                  <Input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoSelect}
                    className="cursor-pointer"
                  />
                  
                  {photoFile && (
                    <div className="space-y-3">
                      <div className="text-sm text-gray-600">
                        Selected: {photoFile.name}
                      </div>
                      
                      {isUploading && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Uploading photo...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <Progress value={uploadProgress} />
                        </div>
                      )}
                      
                      <Button
                        onClick={handlePhotoUpload}
                        disabled={isUploading}
                        className="w-full"
                      >
                        {isUploading ? "Uploading..." : "Upload Photo"}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Continue Button */}
                <Button
                  onClick={skipForNow}
                  className="w-full"
                >
                  Continue to Portfolio
                </Button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
