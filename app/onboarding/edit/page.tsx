"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function EditPage() {
  const router = useRouter()
  const [parsedText, setParsedText] = useState("")
  const [editedText, setEditedText] = useState("")
  const [fileName, setFileName] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationStatus, setGenerationStatus] = useState("")
  const [error, setError] = useState("")
  const [onboardingData, setOnboardingData] = useState<{ slug: string; theme: string } | null>(null)

  useEffect(() => {
    // Get parsed text from localStorage
    const storedText = localStorage.getItem("parsedPDFText")
    const storedFileName = localStorage.getItem("pdfFileName")
    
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

    if (storedText) {
      setParsedText(storedText)
      setEditedText(storedText)
      if (storedFileName) {
        setFileName(storedFileName)
      }
    } else {
      router.push("/onboarding/upload")
    }
  }, [router])

  const handleBack = () => {
    localStorage.removeItem("parsedPDFText")
    localStorage.removeItem("pdfFileName")
    router.push("/onboarding/upload")
  }

  const generatePortfolio = async () => {
    if (!onboardingData || !editedText.trim()) return

    setIsGenerating(true)
    setError("")
    setGenerationProgress(0)

    try {
      setGenerationStatus("Validating your data...")
      setGenerationProgress(10)

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: onboardingData.slug,
          theme: onboardingData.theme,
          text: editedText,
        }),
      })

      setGenerationProgress(50)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to generate portfolio")
      }

      setGenerationStatus("Finalizing your portfolio...")
      setGenerationProgress(90)

      const data = await response.json()
      
      setGenerationProgress(100)
      setGenerationStatus("Done!")

      // Clean up localStorage
      localStorage.removeItem("parsedPDFText")
      localStorage.removeItem("pdfFileName")

      // Redirect to portfolio
      setTimeout(() => {
        const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
        if (isDevelopment) {
          window.location.href = `http://${onboardingData.slug}.localhost:3000`
        } else {
          window.location.href = `https://${onboardingData.slug}.portfolios.dev`
        }
      }, 1000)

    } catch (error) {
      console.error("Generation error:", error)
      setError(error instanceof Error ? error.message : "Failed to generate portfolio")
    } finally {
      setIsGenerating(false)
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
    <div className="min-h-screen bg-[#0C0C0A] flex flex-col px-6 pt-24 pb-16 overflow-hidden">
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
            Step 3 of 3
          </span>
        </div>

        {/* Headline */}
        <h1
          className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Review &
          <br />
          <em className="not-italic text-[#C4622D]">Edit</em>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-[#8C8880] max-w-xl leading-relaxed mb-12">
          Review extracted text and make any needed changes before generating your portfolio.
        </p>
        {fileName && (
          <p className="text-sm text-[#8C8880] mb-8">
            Source: <span className="text-[#F6F1E8]">{fileName}</span>
          </p>
        )}

        {/* Main Content */}
        <div className="bg-white/6 border border-white/8 rounded-2xl p-8 space-y-8">
          {/* Section header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="h-px w-8 bg-[#C4622D]" />
            <span
              className="text-xs tracking-widest uppercase text-[#C4622D]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Extracted Resume Text
            </span>
          </div>

          {/* Text Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[#F6F1E8]">
                Resume Text
              </label>
              <div className="text-xs text-[#8C8880]">
                Editable - Make changes as needed
              </div>
            </div>
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="w-full min-h-[400px] bg-white/6 border border-white/12 rounded-xl px-4 py-3 text-[#F6F1E8] placeholder-[#8C8880]/50 outline-none transition-all text-sm font-mono resize-none"
              style={{ fontFamily: "var(--font-mono)" }}
              placeholder="Your resume text will appear here..."
            />
            <div className="text-xs text-[#8C8880] text-right">
              {editedText.length} characters
            </div>
          </div>

          {/* Tips */}
          <div className="bg-[#C4622D]/10 rounded-2xl p-6 space-y-4 border border-[#C4622D]/20">
            <div className="text-sm font-medium text-[#F6F1E8]">💡 Tips for better results:</div>
            <div className="space-y-3 text-xs text-[#8C8880]">
              <div className="flex items-start gap-3">
                <span className="text-[#C4622D] mt-0.5">•</span>
                <span>Make sure sections are clearly labeled (Experience, Education, Skills, etc.)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#C4622D] mt-0.5">•</span>
                <span>Include dates in a consistent format (MM/YYYY or Month YYYY)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#C4622D] mt-0.5">•</span>
                <span>Add your email and phone if they're missing</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#C4622D] mt-0.5">•</span>
                <span>Ensure company names and job titles are clear</span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-400/10 border border-red-400/30 rounded-xl p-4 flex items-start gap-3">
              <span className="text-red-400 mt-0.5 text-lg">⚠</span>
              <div className="text-sm text-red-400">{error}</div>
            </div>
          )}

          {/* Generation Progress */}
          {isGenerating && (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-[#F6F1E8]">{generationStatus}</span>
                <span className="text-[#C4622D] font-semibold">{generationProgress}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-[#C4622D] transition-all duration-300 ease-out"
                  style={{ width: `${generationProgress}%` }}
                />
              </div>
              <div className="text-xs text-[#8C8880] text-center">
                {generationProgress < 25 && "Validating your data..."}
                {generationProgress >= 25 && generationProgress < 50 && "Parsing resume structure..."}
                {generationProgress >= 50 && generationProgress < 75 && "Enhancing with AI..."}
                {generationProgress >= 75 && "Creating your portfolio..."}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Link
              href="/onboarding/upload"
              disabled={isGenerating}
              className="flex-1 bg-white/6 hover:bg-white/10 border border-white/12 hover:border-white/20 text-[#F6F1E8] px-6 py-3.5 rounded-xl transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed text-center"
            >
              ← Upload Different PDF
            </Link>
            <button
              onClick={generatePortfolio}
              disabled={!editedText.trim() || isGenerating}
              className="flex-1 bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
            >
              {isGenerating ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>✨</span>
                  Generate Portfolio
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
