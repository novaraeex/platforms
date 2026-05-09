import Link from "next/link"

const STEPS = [
  {
    number: "01",
    title: "Export Resume",
    body: "Go to LinkedIn → Settings → Data Privacy → Get a copy of your data. Download your resume as PDF. Takes 30 seconds.",
    aside: "No scraping. No passwords. Just your own data.",
    link: "https://www.linkedin.com/mypreferences/d/download-my-data",
    linkLabel: "Go to LinkedIn settings →",
  },
  {
    number: "02",
    title: "Choose a theme",
    body: "Pick from Minimal, Engineer, or Founder. Each is a distinct design built for a different type of professional.",
    aside: "More themes shipping soon.",
  },
  {
    number: "03",
    title: "Your portfolio, live",
    body: "We parse your data, enhance the copy with AI (as an editor, not a ghostwriter), and publish to your subdomain.",
    aside: "Optionally connect GitHub for live stats and project proof.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 px-6 border-t border-white/8">
      <div className="max-w-4xl mx-auto">

        {/* Section header */}
        <div className="flex items-center gap-3 mb-16">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            How it works
          </span>
        </div>

        {/* Steps */}
        <div className="space-y-0">
          {STEPS.map((step, i) => (
            <div
              key={step.number}
              className="group grid grid-cols-[80px_1fr] sm:grid-cols-[120px_1fr] gap-6 sm:gap-12 py-12 border-b border-white/8 last:border-none"
            >
              {/* Step number */}
              <div className="pt-1">
                <span
                  className="text-4xl sm:text-5xl font-bold text-white/10 group-hover:text-[#C4622D]/30 transition-colors leading-none"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {step.number}
                </span>
              </div>

              {/* Content */}
              <div>
                <h3
                  className="text-2xl sm:text-3xl font-semibold text-[#F6F1E8] mb-3 leading-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {step.title}
                </h3>
                <p className="text-[#8C8880] leading-relaxed mb-3 max-w-lg">
                  {step.body}
                </p>
                <p
                  className="text-xs text-[#8C8880]/60 mb-3"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {step.aside}
                </p>
                {step.link && (
                  <a
                    href={step.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#C4622D] hover:text-[#D4723D] transition-colors"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {step.linkLabel}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 bg-[#C4622D] hover:bg-[#D4723D] text-white font-medium px-8 py-4 rounded-full transition-colors text-base"
          >
            Start building yours
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
