import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import type { PortfolioData } from "@/lib/parser/schema"
import { ThemeMinimal } from "@/components/themes/minimal"
import { ThemeEngineer } from "@/components/themes/engineer"
import { ThemeFounder } from "@/components/themes/founder"

// ISR: regenerate at most every hour
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params
  const portfolio = await prisma.portfolio.findUnique({ where: { slug: subdomain } })
  if (!portfolio) return {}
  const data = portfolio.enhancedData as PortfolioData
  return {
    title: `${data.name} — Portfolio`,
    description: data.headline ?? undefined,
    openGraph: { images: portfolio.photoUrl ? [portfolio.photoUrl] : [] },
  }
}

const THEMES = {
  minimal: ThemeMinimal,
  engineer: ThemeEngineer,
  founder: ThemeFounder,
} as const

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params
  const portfolio = await prisma.portfolio.findUnique({ where: { slug: subdomain } })
  if (!portfolio) notFound()

  const data = (portfolio.enhancedData ?? portfolio.parsedData) as PortfolioData
  
  // Debug: Log the data structure to see what we're working with
  console.log('Portfolio data for', subdomain, ':', {
    hasEnhancedData: !!portfolio.enhancedData,
    hasParsedData: !!portfolio.parsedData,
    dataKeys: Object.keys(data || {}),
    name: data?.name,
    summary: data?.summary?.substring(0, 100),
    experienceCount: data?.experience?.length,
    projectsCount: data?.projects?.length,
    skillsCount: data?.skills?.length
  })
  
  const Theme = THEMES[portfolio.theme as keyof typeof THEMES] ?? ThemeMinimal

  return (
    <Theme
      data={data}
      photoUrl={portfolio.photoUrl ?? null}
      githubData={portfolio.githubData}
    />
  )
}
