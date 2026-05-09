import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { redis } from "@/lib/redis"
import { revalidatePath } from "next/cache"
import { normalizePDFTextToPortfolioData } from "@/lib/parser/pdf-parser"
import { enhancePortfolioData } from "@/lib/ai/enhance"
import { sendEditToken } from "@/lib/email"
import { PortfolioDataSchema } from "@/lib/parser/schema"
import type { PortfolioData } from "@/lib/parser/schema"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { slug, theme, text, email } = body

    // Validate required fields
    if (!slug || !text) {
      return NextResponse.json(
        { error: "Missing required fields: slug and text" },
        { status: 400 }
      )
    }

    // Validate slug format
    if (!slug.match(/^[a-z0-9-]{3,30}$/)) {
      return NextResponse.json(
        { 
          error: "Invalid slug format",
          details: "Slug must be 3-30 characters, lowercase letters, numbers, and hyphens only"
        },
        { status: 400 }
      )
    }

    // Check slug availability
    const existing = await prisma.portfolio.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (existing) {
      return NextResponse.json(
        { 
          error: "Slug already taken",
          details: "This portfolio URL is already in use. Please choose a different slug."
        },
        { status: 409 }
      )
    }

    // Normalize the text to portfolio data
    let parsedData: PortfolioData
    
    try {
      parsedData = normalizePDFTextToPortfolioData(text)
    } catch (parseError) {
      console.error("Text normalization error:", parseError)
      return NextResponse.json(
        { 
          error: "Failed to parse resume data",
          details: "Could not extract structured information from the text. Please ensure your resume has clear sections for experience, education, and skills."
        },
        { status: 400 }
      )
    }

    // Validate with Zod
    const validationResult = PortfolioDataSchema.safeParse(parsedData)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Failed to validate resume data",
          details: "The parsed data doesn't match the required portfolio format. Please ensure your resume includes the necessary sections."
        },
        { status: 400 }
      )
    }

    // AI enhancement (with fallback)
    const enhancedData = await enhancePortfolioData(validationResult.data)

    // Generate edit token
    const editToken = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    const encoder = new TextEncoder()
    const data = encoder.encode(editToken)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const editTokenHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    // Save to database
    const portfolio = await prisma.portfolio.create({
      data: {
        slug,
        theme: theme || "minimal",
        rawData: { text }, // Store the edited text
        parsedData: validationResult.data,
        enhancedData,
        editTokenHash,
      },
    })

    // Cache slug in Redis
    try {
      await redis.set(`slug:${slug}`, "1", { ex: 86400 }) // 24h TTL
    } catch (redisError) {
      console.error("Redis cache error:", redisError)
      // Continue without Redis cache
    }

    // Send edit token via email
    if (validationResult.data.email || email) {
      try {
        await sendEditToken(validationResult.data.email || email, slug, editToken)
      } catch (emailError) {
        console.error("Failed to send edit token email:", emailError)
        // Continue without email
      }
    }

    // Trigger revalidation
    revalidatePath(`/${slug}`)

    return NextResponse.json({
      success: true,
      slug,
      portfolio: {
        id: portfolio.id,
        slug: portfolio.slug,
        theme: portfolio.theme,
        createdAt: portfolio.createdAt
      }
    })

  } catch (error) {
    console.error("Portfolio generation error:", error)
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: "Failed to generate portfolio"
      },
      { status: 500 }
    )
  }
}
