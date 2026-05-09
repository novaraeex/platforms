const FEATURES = [
  {
    icon: "📎",
    title: "Your data, not ours",
    body: "Uses your resume PDF. No scraping, no API keys, no rate limits. Your resume becomes a free structured portfolio.",
  },
  {
    icon: "✦",
    title: "AI as editor, not writer",
    body: "We surface achievements, sharpen language, and cut fluff. We never add skills or experiences that aren't yours.",
  },
  {
    icon: "⚡",
    title: "ISR-cached at the edge",
    body: "Every portfolio is statically generated and served from Vercel's edge network. Sub-second loads, globally.",
  },
  {
    icon: "⌥",
    title: "GitHub integration",
    body: "Connect GitHub to add real proof: top repos, language breakdown, and contribution data. Portfolios that show, not tell.",
  },
  {
    icon: "◈",
    title: "Vanity domains",
    body: "Already own drew.dev? Point it here. We support fully custom domains via CNAME — no Vercel account needed on your end.",
  },
  {
    icon: "↺",
    title: "Update anytime",
    body: "Re-upload a new resume PDF and your portfolio regenerates automatically. Edit token sent to your email — no account required.",
  },
]

export function Features() {
  return (
    <section className="py-28 px-6 border-t border-white/8">
      <div className="max-w-4xl mx-auto">

        {/* Section header */}
        <div className="flex items-center gap-3 mb-16">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Why it works
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/8 rounded-2xl overflow-hidden border border-white/8">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group"
            >
              <div className="text-2xl mb-5 grayscale group-hover:grayscale-0 transition-all">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-[#F6F1E8] mb-2">{f.title}</h3>
              <p className="text-sm text-[#8C8880] leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
