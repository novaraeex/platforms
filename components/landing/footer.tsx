import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-white/8 py-12 px-6">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link href="/" className="flex items-center gap-1.5 mb-2">
            <span
              className="text-[#F6F1E8] text-base"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Folio
            </span>
            <span
              className="text-[#C4622D] text-base"
              style={{ fontFamily: "var(--font-display)" }}
            >
              craft
            </span>
          </Link>
          <p className="text-xs text-[#8C8880]">
            Portfolios for developers who ship.
          </p>
        </div>

        <nav className="flex items-center gap-6">
          <Link
            href="/onboarding"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            Get started
          </Link>
          <Link
            href="/admin"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            Admin
          </Link>
          <a
            href="https://linkedin.com/mypreferences/d/download-my-data"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          >
            Export Resume PDF →
          </a>
        </nav>
      </div>

      <div className="max-w-4xl mx-auto mt-8 pt-6 border-t border-white/6">
        <p
          className="text-xs text-[#8C8880]/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          © {new Date().getFullYear()} Foliocraft. Not affiliated with LinkedIn.
        </p>
      </div>
    </footer>
  )
}
