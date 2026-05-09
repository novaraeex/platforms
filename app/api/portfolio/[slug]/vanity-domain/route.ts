import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { redis } from "@/lib/redis"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const { vanityDomain } = await request.json()

  try {
    // Validate domain format (basic validation)
    if (vanityDomain) {
      const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+$/
      if (!domainRegex.test(vanityDomain)) {
        return NextResponse.json(
          { error: "Invalid domain format" },
          { status: 400 }
        )
      }
    }

    // Update portfolio with vanity domain
    const portfolio = await prisma.portfolio.update({
      where: { slug },
      data: { vanityDomain: vanityDomain || null },
    })

    // Cache vanity domain in Redis (24h TTL)
    if (vanityDomain) {
      await redis.set(`vanity:${vanityDomain}`, slug, { ex: 86400 })
    } else {
      // Remove old vanity domain from cache if it existed
      if (portfolio.vanityDomain) {
        await redis.del(`vanity:${portfolio.vanityDomain}`)
      }
    }

    // Revalidate the portfolio page
    revalidatePath(`/${slug}`)

    return NextResponse.json({
      success: true,
      vanityDomain: portfolio.vanityDomain,
    })

  } catch (error) {
    console.error("Vanity domain update error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
