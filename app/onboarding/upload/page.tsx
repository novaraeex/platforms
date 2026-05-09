"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState("")
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Get onboarding data from cookie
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.name.endsWith(".pdf")) {
      setFile(droppedFile)
      setError("")
    } else {
      setError("Please upload a valid PDF file")
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.name.endsWith(".pdf")) {
        setFile(selectedFile)
        setError("")
      } else {
        setError("Please upload a valid PDF file")
      }
    }
  }

  const uploadFile = async () => {
    if (!file || !onboardingData) return

    setIsUploading(true)
    setError("")
    setUploadProgress(0)
    setUploadStatus("Uploading...")

    const xhr = new XMLHttpRequest()
    
    // Progress tracking
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener("load", () => {
      if (xhr.status === 200) {
        setUploadProgress(100)
        setUploadStatus("Done!")
        
        try {
          const response = JSON.parse(xhr.responseText)
          if (response.success && response.text) {
            // Store parsed text in localStorage and redirect to edit page
            localStorage.setItem("parsedPDFText", response.text)
            localStorage.setItem("pdfFileName", file.name)
            
            setTimeout(() => {
              router.push("/onboarding/edit")
            }, 500)
          } else {
            setError(response.error || "Failed to parse PDF")
            setIsUploading(false)
          }
        } catch (parseError) {
          setError("Failed to process response")
          setIsUploading(false)
        }
      } else {
        try {
          const errorData = JSON.parse(xhr.responseText)
          setError(errorData.error || "Upload failed")
        } catch {
          setError("Upload failed. Please try again.")
        }
        setIsUploading(false)
      }
    })

    xhr.addEventListener("error", () => {
      setError("Network error. Please try again.")
      setIsUploading(false)
    })

    const formData = new FormData()
    formData.append("file", file)
    
    xhr.open("POST", "/api/parse-pdf")
    xhr.setRequestHeader("Accept", "application/json")
    xhr.send(formData)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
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
        {/* Back to onboarding */}
        <div className="mb-8">
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            ← Back to setup
          </Link>
        </div>

        {/* Eyebrow */}
        <div className="animate-fade-up flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Step 2 of 3
          </span>
        </div>

        {/* Headline */}
        <h1
          className="animate-fade-up delay-100 text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Upload Your
          <br />
          <em className="not-italic text-[#C4622D]">Resume</em>
        </h1>

        {/* Subheadline */}
        <p className="animate-fade-up delay-200 text-lg sm:text-xl text-[#8C8880] max-w-xl leading-relaxed mb-12">
          Upload your LinkedIn resume PDF. We'll extract the text and help you review it before generating your portfolio.
        </p>
        {/* Enhanced Drop Zone */}
        <div
          className={`animate-fade-up delay-300 border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 ${
            isDragging
              ? "border-[#C4622D] bg-[#C4622D]/10 scale-[1.02]"
              : "border-white/20 hover:border-white/30 hover:bg-white/4"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          {file ? (
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-[#C4622D]/20 rounded-2xl flex items-center justify-center">
                  <div className="text-3xl">📄</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="text-xl font-semibold text-[#F6F1E8]">{file.name}</div>
                <div className="text-sm text-[#8C8880]">{formatFileSize(file.size)}</div>
                <div className="flex items-center justify-center gap-2 text-xs text-emerald-400 bg-emerald-400/10 px-4 py-2 rounded-full w-fit mx-auto">
                  <span>✓</span>
                  PDF Resume Ready
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null)
                  setError("")
                }}
                className="text-[#8C8880] hover:text-[#F6F1E8] transition-colors text-sm"
              >
                Remove File →
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-white/6 rounded-2xl flex items-center justify-center">
                  <div className="text-3xl grayscale hover:grayscale-0 transition-all">📄</div>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-xl font-semibold text-[#F6F1E8]">Drop your resume PDF here</p>
                <p className="text-sm text-[#8C8880]">Supports PDF resume files for quick portfolio generation</p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/6 hover:bg-white/10 border border-white/12 hover:border-white/20 text-[#F6F1E8] px-6 py-3 rounded-xl transition-all text-sm"
              >
                Choose PDF File →
              </button>
            </div>
          )}
        </div>

        {/* Enhanced Error Message */}
        {error && (
          <div className="animate-fade-up delay-400 bg-red-400/10 border border-red-400/30 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-400 mt-0.5 text-lg">⚠</span>
            <div className="text-sm text-red-400">{error}</div>
          </div>
        )}

        {/* Enhanced Upload Progress */}
        {isUploading && (
          <div className="animate-fade-up delay-400 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-[#F6F1E8]">{uploadStatus}</span>
              <span className="text-[#C4622D] font-semibold">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-[#C4622D] transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="text-xs text-[#8C8880] text-center">
              {uploadProgress < 25 && "Preparing your resume..."}
              {uploadProgress >= 25 && uploadProgress < 50 && "Parsing PDF content..."}
              {uploadProgress >= 50 && uploadProgress < 75 && "Extracting text..."}
              {uploadProgress >= 75 && "Ready for review..."}
            </div>
          </div>
        )}

        {/* Enhanced Upload Button */}
        <div className="animate-fade-up delay-500">
          <button
            onClick={uploadFile}
            disabled={!file || isUploading}
            className="w-full bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
          >
            {isUploading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <span>📄</span>
                Parse & Review PDF
              </div>
            )}
          </button>
        </div>

        {/* Enhanced Help Section */}
        <div className="animate-fade-up delay-600 bg-white/6 rounded-2xl p-6 space-y-4 border border-white/8">
          <div className="text-sm font-medium text-[#F6F1E8]">How it works:</div>
          <div className="space-y-3 text-xs text-[#8C8880]">
            <div className="flex items-start gap-3">
              <span className="text-[#C4622D] mt-0.5">1.</span>
              <span>Upload your resume PDF (we'll extract the text)</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#C4622D] mt-0.5">2.</span>
              <span>Review and edit the extracted text</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#C4622D] mt-0.5">3.</span>
              <span>Generate your personalized portfolio</span>
            </div>
          </div>
          <a
            href="https://www.canva.com/resumes"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs text-[#C4622D] hover:text-[#D4723D] font-medium transition-colors"
          >
            Create Resume in Canva →
          </a>
        </div>
      </div>
    </div>
  )
}
