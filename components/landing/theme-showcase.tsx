import Link from "next/link"

const THEMES = [
  {
    id: "minimal",
    label: "Minimal",
    tagline: "Swiss editorial. For those who let the work speak.",
    bg: "#F6F1E8",
    textPrimary: "#1A1A18",
    textSecondary: "#6B6860",
    accent: "#2D5016",
    font: "DM Serif Display",
    preview: {
      name: "Sarah Chen",
      headline: "Staff Engineer at Stripe",
      skills: ["Distributed Systems", "Rust", "Go"],
    },
  },
  {
    id: "engineer",
    label: "Engineer",
    tagline: "Terminal precision. For engineers who ship.",
    bg: "#0D1117",
    textPrimary: "#E6EDF3",
    textSecondary: "#7D8590",
    accent: "#58A6FF",
    accentGreen: "#3FB950",
    font: "IBM Plex Mono",
    preview: {
      name: "marcus.dev",
      headline: "Senior SWE @ Vercel",
      skills: ["TypeScript", "Next.js", "Postgres"],
    },
  },
  {
    id: "founder",
    label: "Founder",
    tagline: "Bold and loud. For builders who want to be remembered.",
    bg: "#000000",
    textPrimary: "#FFFFFF",
    textSecondary: "#888888",
    accent: "#F59E0B",
    font: "Syne",
    preview: {
      name: "ALEX MORGAN",
      headline: "Building the future of work",
      skills: ["Product", "Venture", "0→1"],
    },
  },
]

export function ThemeShowcase() {
  return (
    <section id="themes" className="py-28 px-6 border-t border-white/8">
      <div className="max-w-6xl mx-auto">

        {/* Section header */}
        <div className="flex items-start justify-between mb-16 gap-6 flex-col sm:flex-row">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-[#C4622D]" />
              <span
                className="text-xs tracking-widest uppercase text-[#C4622D]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                Themes
              </span>
            </div>
            <h2
              className="text-4xl sm:text-5xl font-bold text-[#F6F1E8] leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              One schema.
              <br />
              Three identities.
            </h2>
          </div>
          <p className="text-[#8C8880] max-w-xs leading-relaxed self-end sm:text-right">
            Your data doesn't change. Your presentation does. Pick the one that matches how you want to be seen.
          </p>
        </div>

        {/* Theme cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {THEMES.map((theme) => (
            <Link
              key={theme.id}
              href={`/onboarding?theme=${theme.id}`}
              className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#C4622D]/50 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/40"
            >
              {/* Mini preview */}
              <div
                className="h-52 p-5 flex flex-col justify-between"
                style={{ backgroundColor: theme.bg, fontFamily: theme.font + ", sans-serif" }}
              >
                {/* Mock browser chrome */}
                <div className="flex items-center gap-1.5 mb-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
                  <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
                  <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
                  <div
                    className="ml-2 text-[9px] rounded px-2 py-0.5"
                    style={{
                      backgroundColor: theme.id === "minimal" ? "#e8e3d8" : "#ffffff12",
                      color: theme.textSecondary,
                    }}
                  >
                    {theme.preview.name.toLowerCase().replace(" ", "")}.foliocraft.dev
                  </div>
                </div>

                {/* Mock content */}
                <div>
                  <p
                    className="text-sm font-bold mb-1 leading-tight"
                    style={{ color: theme.textPrimary, fontSize: theme.id === "founder" ? "15px" : "13px", letterSpacing: theme.id === "founder" ? "0.05em" : "normal" }}
                  >
                    {theme.preview.name}
                  </p>
                  <p
                    className="mb-3 leading-snug"
                    style={{ color: theme.textSecondary, fontSize: "11px", fontFamily: theme.id === "engineer" ? "monospace" : "inherit" }}
                  >
                    {theme.id === "engineer" ? `> ${theme.preview.headline}` : theme.preview.headline}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {theme.preview.skills.map((s) => (
                      <span
                        key={s}
                        className="text-[9px] px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: theme.accent + "22",
                          color: theme.accent,
                          fontFamily: theme.id === "engineer" ? "monospace" : "inherit",
                        }}
                      >
                        {theme.id === "engineer" ? `[${s}]` : s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Label */}
              <div className="bg-[#141412] border-t border-white/8 px-5 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#F6F1E8] mb-0.5">{theme.label}</p>
                    <p className="text-xs text-[#8C8880]">{theme.tagline}</p>
                  </div>
                  <span className="text-[#C4622D] text-sm mt-0.5 group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
