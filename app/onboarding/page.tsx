"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

function useSlugCheck(slug: string) {
  const [state, setState] = useState<"idle" | "checking" | "available" | "taken" | "invalid">("idle")

  useEffect(() => {
    if (!slug) { setState("idle"); return }
    if (!/^[a-z0-9-]{3,30}$/.test(slug)) { setState("invalid"); return }

    setState("checking")
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/slug?slug=${encodeURIComponent(slug)}`)
        const { available } = await res.json()
        setState(available ? "available" : "taken")
      } catch {
        setState("idle")
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [slug])

  return state
}

const STATUS_COPY: Record<string, { text: string; color: string }> = {
  idle:      { text: "",                                color: "" },
  checking:  { text: "Checking…",                      color: "text-[#8C8880]" },
  available: { text: "✓ Available — claim it",         color: "text-emerald-400" },
  taken:     { text: "✗ Already taken",                color: "text-red-400" },
  invalid:   { text: "3–30 chars, lowercase + hyphens",color: "text-amber-400" },
}

export default function OnboardingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [slug, setSlug] = useState(searchParams.get("slug") || "")
  const [theme, setTheme] = useState(searchParams.get("theme") || "minimal")
  const [focused, setFocused] = useState(false)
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
        {/* Back to home */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            ← Back to home
          </Link>
        </div>

        {/* Eyebrow */}
        <div className="animate-fade-up flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Step 1 of 3
          </span>
        </div>

        {/* Headline */}
        <h1
          className="animate-fade-up delay-100 text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Create Your
          <br />
          <em className="not-italic text-[#C4622D]">Portfolio</em>
        </h1>

        {/* Subheadline */}
        <p className="animate-fade-up delay-200 text-lg sm:text-xl text-[#8C8880] max-w-xl leading-relaxed mb-12">
          Choose your URL and theme. Your portfolio will live at{" "}
          <span style={{ fontFamily: "var(--font-mono)" }} className="text-[#F6F1E8]">
            {slug || "your-name"}.foliocraft.dev
          </span>
        </p>
        {/* Slug form */}
        <form
          onSubmit={handleSubmit}
          className="animate-fade-up delay-300 flex flex-col sm:flex-row gap-3 max-w-xl mb-8"
        >
          <div className="relative flex-1">
            {/* Domain prefix */}
            <span
              className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#8C8880] select-none pointer-events-none"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              /
            </span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              placeholder="your-name"
              maxLength={30}
              className={`w-full bg-white/6 border rounded-xl pl-8 pr-4 py-3.5 text-[#F6F1E8] placeholder-[#8C8880]/50 outline-none transition-all text-sm ${
                focused
                  ? "border-[#C4622D]/60 ring-2 ring-[#C4622D]/15"
                  : "border-white/12 hover:border-white/20"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
              aria-label="Choose your portfolio username"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </div>

          <button
            type="submit"
            disabled={status !== "available"}
            className="shrink-0 bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
          >
            Continue →
          </button>
        </form>

        {/* Slug status */}
        <div className="animate-fade-up delay-400 mb-12 h-5">
          {status !== "idle" && (
            <p
              className={`text-xs ${STATUS_COPY[status]?.color}`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {STATUS_COPY[status]?.text}
            </p>
          )}
        </div>

        {/* Theme picker */}
        <div className="animate-fade-up delay-500 mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-px w-8 bg-[#C4622D]" />
            <span
              className="text-xs tracking-widest uppercase text-[#C4622D]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Choose Theme
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/8 rounded-2xl overflow-hidden border border-white/8">
            {/* Minimal Theme */}
            <div
              onClick={() => setTheme("minimal")}
              className={`bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group cursor-pointer ${
                theme === "minimal" ? "ring-2 ring-[#C4622D]/60" : ""
              }`}
            >
              <div className="text-2xl mb-5 grayscale group-hover:grayscale-0 transition-all">🎯</div>
              <h3 className="text-base font-semibold text-[#F6F1E8] mb-2">Minimal</h3>
              <p className="text-sm text-[#8C8880] leading-relaxed">Clean & elegant Swiss design</p>
            </div>

            {/* Engineer Theme */}
            <div
              onClick={() => setTheme("engineer")}
              className={`bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group cursor-pointer ${
                theme === "engineer" ? "ring-2 ring-[#C4622D]/60" : ""
              }`}
            >
              <div className="text-2xl mb-5 grayscale group-hover:grayscale-0 transition-all">⚙️</div>
              <h3 className="text-base font-semibold text-[#F6F1E8] mb-2">Engineer</h3>
              <p className="text-sm text-[#8C8880] leading-relaxed">Dark terminal-style with code focus</p>
            </div>

            {/* Founder Theme */}
            <div
              onClick={() => setTheme("founder")}
              className={`bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group cursor-pointer ${
                theme === "founder" ? "ring-2 ring-[#C4622D]/60" : ""
              }`}
            >
              <div className="text-2xl mb-5 grayscale group-hover:grayscale-0 transition-all">🚀</div>
              <h3 className="text-base font-semibold text-[#F6F1E8] mb-2">Founder</h3>
              <p className="text-sm text-[#8C8880] leading-relaxed">Bold & confident startup aesthetic</p>
            </div>
          </div>
        </div>

        {/* Continue button */}
        <div className="animate-fade-up delay-600">
          <button
            onClick={handleSubmit}
            disabled={!slug || status !== "available" || isSubmitting}
            className="w-full bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
          >
            {isSubmitting ? "Creating..." : "Continue to Upload"}
          </button>
        </div>
      </div>
    </div>
  )
}
