import { NextRequest, NextResponse } from "next/server"
import { redis } from "@/lib/redis"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get("slug")

  if (!slug) {
    return NextResponse.json(
      { error: "Slug parameter is required" },
      { status: 400 }
    )
  }

  // Validate slug format
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) {
    return NextResponse.json({
      available: false,
      reason: "Invalid format. Must be 3-30 characters, lowercase letters, numbers, and hyphens only."
    })
  }

  try {
    // Check Redis first (O(1))
    const cached = await redis.get(`slug:${slug}`)
    if (cached) {
      return NextResponse.json({
        available: false,
        reason: "Slug is already taken"
      })
    }

    // Fall back to Postgres
    const existing = await prisma.portfolio.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (existing) {
      // Cache the result in Redis
      await redis.set(`slug:${slug}`, "1", { ex: 86400 })
      return NextResponse.json({
        available: false,
        reason: "Slug is already taken"
      })
    }

    return NextResponse.json({ available: true })

  } catch (error) {
    console.error("Slug check error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
