import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { redis } from "@/lib/redis"
import { revalidatePath } from "next/cache"
import { VanityDomainSettings } from "@/components/settings/vanity-domain-settings"

// ISR: regenerate at most every hour
export const revalidate = 3600

async function getPortfolio(slug: string) {
  const portfolio = await prisma.portfolio.findUnique({ 
    where: { slug },
    select: {
      id: true,
      slug: true,
      vanityDomain: true,
      data: true,
    }
  })
  return portfolio
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const portfolio = await getPortfolio(slug)
  
  if (!portfolio) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your portfolio settings for {slug}.portfolios.dev</p>
        </div>
        
        <VanityDomainSettings 
          portfolio={portfolio}
        />
      </div>
    </div>
  )
}
