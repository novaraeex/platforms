"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, FileText, Upload, CheckCircle, XCircle } from "lucide-react"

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
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6 text-red-600" />
              Upload Resume PDF
            </CardTitle>
            <CardDescription className="text-base">
              Step 2 of 3: Upload your resume PDF file for preview and editing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Enhanced Drop Zone */}
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                isDragging
                  ? "border-blue-500 bg-blue-50 scale-[1.02]"
                  : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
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
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <FileText className="w-16 h-16 text-red-500" />
                  </div>
                  <div className="space-y-2">
                    <div className="font-medium text-lg">{file.name}</div>
                    <div className="text-sm text-gray-500">{formatFileSize(file.size)}</div>
                    <div className="flex items-center justify-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full w-fit mx-auto">
                      <CheckCircle className="w-3 h-3" />
                      PDF Resume
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFile(null)
                      setError("")
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Remove File
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-center">
                    <div className="text-center">
                      <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
                      <div className="text-sm font-medium text-gray-700">PDF Resume</div>
                      <div className="text-xs text-gray-500">Professional resume</div>
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-lg">Drop your resume PDF here</p>
                    <p className="text-sm text-gray-500">Supports PDF resume files for quick portfolio generation</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-2"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choose PDF File
                  </Button>
                </div>
              )}
            </div>

            {/* Enhanced Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-600">{error}</div>
              </div>
            )}

            {/* Enhanced Upload Progress */}
            {isUploading && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium">{uploadStatus}</span>
                  <span className="text-red-600 font-semibold">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full h-2" />
                <div className="text-xs text-gray-500 text-center">
                  {uploadProgress < 25 && "Preparing your resume..."}
                  {uploadProgress >= 25 && uploadProgress < 50 && "Parsing PDF content..."}
                  {uploadProgress >= 50 && uploadProgress < 75 && "Extracting text..."}
                  {uploadProgress >= 75 && "Ready for review..."}
                </div>
              </div>
            )}

            {/* Enhanced Upload Button */}
            <Button
              onClick={uploadFile}
              disabled={!file || isUploading}
              className="w-full py-3 text-base font-semibold bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 transition-all duration-200 disabled:opacity-50"
              size="lg"
            >
              {isUploading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Parse & Review PDF
                </div>
              )}
            </Button>

            {/* Enhanced Help Section */}
            <div className="bg-red-50 rounded-lg p-4 space-y-3">
              <div className="text-sm font-medium text-red-900">How it works:</div>
              <div className="space-y-2 text-xs text-red-700">
                <div className="flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">1.</span>
                  <span>Upload your resume PDF (we'll extract the text)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">2.</span>
                  <span>Review and edit the extracted text</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">3.</span>
                  <span>Generate your personalized portfolio</span>
                </div>
              </div>
              <a
                href="https://www.canva.com/resumes"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-red-600 hover:text-red-800 font-medium"
              >
                Create Resume in Canva →
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
