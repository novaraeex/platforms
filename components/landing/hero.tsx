"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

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

export function Hero() {
  const [slug, setSlug]     = useState("")
  const [focused, setFocused] = useState(false)
  const inputRef             = useRef<HTMLInputElement>(null)
  const router               = useRouter()
  const status               = useSlugCheck(slug)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (status !== "available") { inputRef.current?.focus(); return }
    router.push(`/onboarding?slug=${encodeURIComponent(slug)}`)
  }

  return (
    <section className="relative min-h-screen flex flex-col justify-center px-6 pt-24 pb-16 overflow-hidden">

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

        {/* Eyebrow */}
        <div className="animate-fade-up flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            LinkedIn → Portfolio
          </span>
        </div>

        {/* Headline */}
        <h1
          className="animate-fade-up delay-100 text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Your work deserves
          <br />
          <em className="not-italic text-[#C4622D]">better</em> than a PDF.
        </h1>

        {/* Subheadline */}
        <p className="animate-fade-up delay-200 text-lg sm:text-xl text-[#8C8880] max-w-xl leading-relaxed mb-12">
          Upload your LinkedIn export. Pick a theme. Get a live portfolio at{" "}
          <span style={{ fontFamily: "var(--font-mono)" }} className="text-[#F6F1E8]">
            you.foliocraft.dev
          </span>{" "}
          in under 60 seconds.
        </p>

        {/* Slug form */}
        <form
          onSubmit={handleSubmit}
          className="animate-fade-up delay-300 flex flex-col sm:flex-row gap-3 max-w-xl"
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
              ref={inputRef}
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="your-name"
              maxLength={30}
              className={`w-full bg-white/6 border rounded-xl pl-8 pr-4 py-3.5 text-[#F6F1E8] placeholder-[#8C8880]/50 outline-none transition-all text-sm ${
                focused
                  ? "border-[#C4622D]/60 ring-2 ring-[#C4622D]/15"
                  : "border-white/12 hover:border-white/20"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
              aria-label="Choose your portfolio username"
            />
          </div>

          <button
            type="submit"
            disabled={status !== "available"}
            className="shrink-0 bg-[#C4622D] hover:bg-[#D4723D] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-3.5 rounded-xl transition-all text-sm active:scale-95"
          >
            Claim username →
          </button>
        </form>

        {/* Slug status */}
        <div className="animate-fade-up delay-400 mt-3 h-5">
          {status !== "idle" && (
            <p
              className={`text-xs ${STATUS_COPY[status]?.color}`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {STATUS_COPY[status]?.text}
            </p>
          )}
        </div>

        {/* Social proof */}
        <div className="animate-fade-up delay-500 mt-12 flex items-center gap-4">
          <div className="flex -space-x-2">
            {["bg-amber-600", "bg-teal-600", "bg-violet-600", "bg-rose-600"].map((c, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full ${c} border-2 border-[#0C0C0A] flex items-center justify-center text-xs text-white font-medium`}
              >
                {["JD", "SK", "PR", "AL"][i]}
              </div>
            ))}
          </div>
          <p className="text-sm text-[#8C8880]">
            Join <span className="text-[#F6F1E8]">2,400+</span> developers who already shipped theirs
          </p>
        </div>
      </div>
    </section>
  )
}
