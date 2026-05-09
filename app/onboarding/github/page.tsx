"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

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
      <div className="min-h-screen bg-[#0C0C0A] flex items-center justify-center">
        <div className="text-center text-[#F6F1E8]">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0C0C0A] flex flex-col justify-center px-6 pt-24 pb-16 overflow-hidden">
      {/* Background grain + radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 20%, rgba(196,98,45,0.12) 0%, transparent 70%)",
        }}
      />

      {/* Horizontal rule decorations */}
      <div className="absolute top-1/3 left-0 right-0 h-px bg-white/4" />

      <div className="relative max-w-4xl mx-auto w-full">
        {/* Back to upload */}
        <div className="mb-8">
          <Link
            href="/onboarding/upload"
            className="inline-flex items-center gap-2 text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            ← Back to upload
          </Link>
        </div>

        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Optional Step
          </span>
        </div>

        {/* Headline */}
        <h1
          className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Connect
          <br />
          <em className="not-italic text-[#C4622D]">GitHub</em>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-[#8C8880] max-w-xl leading-relaxed mb-12">
          Add your GitHub data and profile photo to make your portfolio more complete.
        </p>
        {/* Main Content */}
        <div className="bg-white/6 border border-white/8 rounded-2xl p-8 space-y-8">
          {/* GitHub Connection */}
          {!githubData ? (
            <div className="space-y-8">
              <div className="text-center space-y-6">
                <div className="text-6xl grayscale hover:grayscale-0 transition-all">🐙</div>
                <div className="space-y-4">
                  <p className="text-xl font-semibold text-[#F6F1E8]">
                    Connect your GitHub
                  </p>
                  <p className="text-sm text-[#8C8880] max-w-md mx-auto">
                    Showcase your repositories and contributions to prove your skills
                  </p>
                </div>
              </div>
              
              <button
                onClick={connectGitHub}
                disabled={isConnecting}
                className="w-full bg-white/6 hover:bg-white/10 border border-white/12 hover:border-white/20 text-[#F6F1E8] px-6 py-3.5 rounded-xl transition-all text-sm"
              >
                {isConnecting ? "Connecting..." : "Connect GitHub →"}
              </button>
              
              <button
                onClick={skipForNow}
                className="w-full text-[#8C8880] hover:text-[#F6F1E8] transition-colors text-sm"
              >
                Skip for now →
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* GitHub Success */}
              <div className="bg-emerald-400/10 rounded-2xl p-6 border border-emerald-400/30">
                <div className="flex items-center gap-3 text-emerald-400 mb-3">
                  <span className="text-2xl">✓</span>
                  <span className="font-medium text-lg">GitHub connected successfully!</span>
                </div>
                <div className="text-sm text-emerald-400">
                  {(githubData as any)?.login} • {(githubData as any)?.publicRepos} repos
                </div>
              </div>

              {/* Photo Upload */}
              <div className="space-y-6">
                <div className="text-center space-y-4">
                  <div className="text-5xl grayscale hover:grayscale-0 transition-all">📷</div>
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-[#F6F1E8]">
                      Add a profile photo
                    </p>
                    <p className="text-sm text-[#8C8880]">
                      Optional but recommended
                    </p>
                  </div>
                </div>
                  
                  <div className="space-y-4">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoSelect}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label
                      htmlFor="photo-upload"
                      className="block w-full bg-white/6 hover:bg-white/10 border border-white/12 hover:border-white/20 text-[#F6F1E8] px-6 py-3.5 rounded-xl transition-all text-sm text-center cursor-pointer"
                    >
                      Choose Photo File →
                    </label>
                    
                    {photoFile && (
                      <div className="space-y-4">
                        <div className="text-sm text-[#8C8880] text-center">
                          Selected: <span className="text-[#F6F1E8]">{photoFile.name}</span>
                        </div>
                        
                        {isUploading && (
                          <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                              <span className="text-[#F6F1E8]">Uploading photo...</span>
                              <span className="text-[#C4622D]">{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                              <div 
                                className="h-full bg-[#C4622D] transition-all duration-300 ease-out"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          </div>
                        )}
                        
                        <button
                          onClick={handlePhotoUpload}
                          disabled={isUploading}
                          className="w-full bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
                        >
                          {isUploading ? "Uploading..." : "Upload Photo →"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Continue Button */}
                <button
                  onClick={skipForNow}
                  className="w-full bg-[#C4622D] hover:bg-[#D4723D] text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
                >
                  Continue to Portfolio →
                </button>
              </div>
            </div>
          )}
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-400/10 border border-red-400/30 rounded-xl p-4 flex items-start gap-3">
              <span className="text-red-400 mt-0.5 text-lg">⚠</span>
              <div className="text-sm text-red-400">{error}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
