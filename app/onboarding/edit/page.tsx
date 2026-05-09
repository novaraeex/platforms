"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, FileText, Edit3, CheckCircle, ArrowLeft, Sparkles } from "lucide-react"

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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Upload
          </Button>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Edit3 className="w-6 h-6 text-red-600" />
              <h1 className="text-3xl font-bold text-gray-900">Review & Edit</h1>
            </div>
            <p className="text-gray-600">
              Step 3 of 3: Review extracted text and make any needed changes
            </p>
            {fileName && (
              <p className="text-sm text-gray-500 mt-2">
                Source: {fileName}
              </p>
            )}
          </div>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Extracted Resume Text
            </CardTitle>
            <CardDescription>
              Review the text extracted from your PDF. You can edit it to fix any errors or add missing information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Text Editor */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Resume Text
                </label>
                <div className="text-xs text-gray-500">
                  Editable - Make changes as needed
                </div>
              </div>
              <Textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="min-h-[400px] font-mono text-sm"
                placeholder="Your resume text will appear here..."
              />
              <div className="text-xs text-gray-500 text-right">
                {editedText.length} characters
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 rounded-lg p-4 space-y-3">
              <div className="text-sm font-medium text-blue-900">💡 Tips for better results:</div>
              <div className="space-y-2 text-xs text-blue-700">
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Make sure sections are clearly labeled (Experience, Education, Skills, etc.)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Include dates in a consistent format (MM/YYYY or Month YYYY)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Add your email and phone if they're missing</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Ensure company names and job titles are clear</span>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-600">{error}</div>
              </div>
            )}

            {/* Generation Progress */}
            {isGenerating && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium">{generationStatus}</span>
                  <span className="text-red-600 font-semibold">{generationProgress}%</span>
                </div>
                <Progress value={generationProgress} className="w-full h-2" />
                <div className="text-xs text-gray-500 text-center">
                  {generationProgress < 25 && "Validating your data..."}
                  {generationProgress >= 25 && generationProgress < 50 && "Parsing resume structure..."}
                  {generationProgress >= 50 && generationProgress < 75 && "Enhancing with AI..."}
                  {generationProgress >= 75 && "Creating your portfolio..."}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={isGenerating}
                className="flex-1"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Upload Different PDF
              </Button>
              <Button
                onClick={generatePortfolio}
                disabled={!editedText.trim() || isGenerating}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Generate Portfolio
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
