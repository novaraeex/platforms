import { Nav }           from "@/components/landing/nav"
import { Hero }          from "@/components/landing/hero"
import { HowItWorks }    from "@/components/landing/how-it-works"
import { ThemeShowcase } from "@/components/landing/theme-showcase"
import { Features }      from "@/components/landing/features"
import { Footer }        from "@/components/landing/footer"

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <ThemeShowcase />
        <Features />
      </main>
      <Footer />
    </>
  )
}
