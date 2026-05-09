"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

export function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0C0C0A]/90 backdrop-blur-md border-b border-white/8"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Wordmark */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span
            className="text-[#F6F1E8] text-lg leading-none"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Folio
          </span>
          <span
            className="text-[#C4622D] text-lg leading-none"
            style={{ fontFamily: "var(--font-display)" }}
          >
            craft
          </span>
        </Link>

        {/* Right side */}
        <nav className="flex items-center gap-6">
          <Link
            href="#how-it-works"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors hidden sm:block"
          >
            How it works
          </Link>
          <Link
            href="#themes"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors hidden sm:block"
          >
            Themes
          </Link>
          <Link
            href="/admin"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            Admin
          </Link>
          <Link
            href="/onboarding"
            className="text-sm bg-[#C4622D] hover:bg-[#D4723D] text-white px-4 py-2 rounded-full transition-colors"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  )
}
