"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

export default function OnboardingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [slug, setSlug] = useState(searchParams.get("slug") || "")
  const [theme, setTheme] = useState(searchParams.get("theme") || "minimal")
  const [isCheckingSlug, setIsCheckingSlug] = useState(false)
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Debounced slug check
  useEffect(() => {
    if (!slug || slug.length < 3) {
      setSlugAvailable(null)
      return
    }

    const timer = setTimeout(async () => {
      if (/^[a-z0-9-]{3,30}$/.test(slug)) {
        setIsCheckingSlug(true)
        try {
          const response = await fetch(`/api/slug?slug=${slug}`)
          const data = await response.json()
          setSlugAvailable(data.available)
        } catch (error) {
          setSlugAvailable(null)
        } finally {
          setIsCheckingSlug(false)
        }
      } else {
        setSlugAvailable(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug || slugAvailable !== true || isSubmitting) return

    setIsSubmitting(true)
    try {
      // Store onboarding state in cookie
      document.cookie = `onboarding=${JSON.stringify({ slug, theme })}; path=/; max-age=3600; SameSite=Lax`
      router.push("/onboarding/upload")
    } catch (error) {
      console.error("Failed to save onboarding state:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getSlugStatusColor = () => {
    if (isCheckingSlug) return "text-gray-500"
    if (slugAvailable === true) return "text-green-500"
    if (slugAvailable === false) return "text-red-500"
    return "text-gray-500"
  }

  const getSlugStatusIcon = () => {
    if (isCheckingSlug) return "⏳"
    if (slugAvailable === true) return "✓"
    if (slugAvailable === false) return "✗"
    return ""
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Create Your Portfolio</CardTitle>
            <CardDescription>
              Step 1 of 3: Choose your URL and theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Slug Input */}
              <div className="space-y-2">
                <Label htmlFor="slug">Portfolio URL</Label>
                <div className="flex">
                  <Input
                    id="slug"
                    type="text"
                    placeholder="johndoe"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    className="rounded-r-none"
                  />
                  <div className="flex items-center px-3 bg-gray-50 border border-l-0 rounded-r-md">
                    <span className="text-sm text-gray-500">.portfolios.dev</span>
                  </div>
                </div>
                <div className={`text-sm flex items-center gap-2 ${getSlugStatusColor()}`}>
                  <span>{getSlugStatusIcon()}</span>
                  <span>
                    {isCheckingSlug && "Checking..."}
                    {slugAvailable === true && "Available!"}
                    {slugAvailable === false && "Not available"}
                    {slugAvailable === null && slug.length >= 3 && "Enter a slug to check availability"}
                    {slug.length < 3 && "Must be at least 3 characters"}
                  </span>
                </div>
              </div>

              {/* Theme Picker */}
              <div className="space-y-4">
                <Label>Choose a Theme</Label>
                <RadioGroup value={theme} onValueChange={setTheme}>
                  {/* Minimal Theme */}
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="minimal" id="minimal" />
                    <Label htmlFor="minimal" className="flex-1 cursor-pointer">
                      <div className="border rounded-lg p-3 hover:bg-gray-50">
                        <div className="font-medium">Minimal</div>
                        <div className="text-sm text-gray-500">Clean & elegant Swiss design</div>
                      </div>
                    </Label>
                  </div>

                  {/* Engineer Theme */}
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="engineer" id="engineer" />
                    <Label htmlFor="engineer" className="flex-1 cursor-pointer">
                      <div className="border rounded-lg p-3 hover:bg-gray-50">
                        <div className="font-medium">Engineer</div>
                        <div className="text-sm text-gray-500">Dark terminal-style with code focus</div>
                      </div>
                    </Label>
                  </div>

                  {/* Founder Theme */}
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="founder" id="founder" />
                    <Label htmlFor="founder" className="flex-1 cursor-pointer">
                      <div className="border rounded-lg p-3 hover:bg-gray-50">
                        <div className="font-medium">Founder</div>
                        <div className="text-sm text-gray-500">Bold & confident startup aesthetic</div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={!slug || slugAvailable !== true || isSubmitting}
              >
                {isSubmitting ? "Continuing..." : "Continue to Upload"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
