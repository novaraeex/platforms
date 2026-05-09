import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { redis } from "@/lib/redis"
import { revalidatePath } from "next/cache"
import { parsePDFWithPDF2JSON, normalizePDFTextToPortfolioData } from "@/lib/parser/pdf-parser"
import { enhancePortfolioData } from "@/lib/ai/enhance"
import { sendEditToken } from "@/lib/email"
import { PortfolioDataSchema } from "@/lib/parser/schema"
import type { PortfolioData } from "@/lib/parser/schema"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const slug = formData.get("slug") as string
    const theme = formData.get("theme") as string

    // Validate slug
    if (!slug || !/^[a-z0-9-]{3,30}$/.test(slug)) {
      return NextResponse.json(
        { error: "Invalid slug. Must be 3-30 characters, lowercase letters, numbers, and hyphens only." },
        { status: 400 }
      )
    }

    // Check slug availability
    const existingPortfolio = await prisma.portfolio.findUnique({
      where: { slug }
    })

    if (existingPortfolio) {
      return NextResponse.json(
        { error: "Slug is already taken" },
        { status: 409 }
      )
    }

    // Check Redis cache
    const cachedSlug = await redis.get(`slug:${slug}`)
    if (cachedSlug) {
      return NextResponse.json(
        { error: "Slug is already taken" },
        { status: 409 }
      )
    }

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    if (!file.name.endsWith(".pdf")) {
      return NextResponse.json(
        { 
          error: "Invalid file format",
          details: "Please upload a valid PDF resume file"
        },
        { status: 400 }
      )
    }

    // File size validation (max 10MB for PDF)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { 
          error: "File too large",
          details: "Maximum file size is 10MB for PDF files"
        },
        { status: 400 }
      )
    }

    // Minimum file size check
    if (file.size < 1024) { // 1KB minimum
      return NextResponse.json(
        { 
          error: "File too small",
          details: "The uploaded file appears to be empty or corrupted"
        },
        { status: 400 }
      )
    }

    // Parse PDF using pdf2json
    let parsedData: PortfolioData
    
    try {
      const pdfText = await parsePDFWithPDF2JSON(file)
      parsedData = normalizePDFTextToPortfolioData(pdfText)
    } catch (parseError) {
      console.error("PDF parsing error:", parseError)
      return NextResponse.json(
        { 
          error: "Failed to parse PDF",
          details: "Unable to parse the PDF file. Please ensure it contains selectable text (not scanned images)."
        },
        { status: 400 }
      )
    }
    
    // Validate with Zod
    const validationResult = PortfolioDataSchema.safeParse(parsedData)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Failed to parse resume data",
          details: "Could not extract structured information from the PDF. Please ensure your resume has clear sections for experience, education, and skills."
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
    
    // Hash the edit token for storage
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
        rawData: { pdfText: "" }, // Store minimal raw data for PDFs
        parsedData: validationResult.data,
        enhancedData,
        editTokenHash,
      },
    })

    // Send edit token via email
    if (validationResult.data.email) {
      try {
        await sendEditToken(validationResult.data.email, slug, editToken)
      } catch (emailError) {
        console.error("Failed to send edit token email:", emailError)
        // Don't fail the request if email fails
      }
    }

    // Cache slug in Redis
    await redis.set(`slug:${slug}`, "1", { ex: 86400 }) // 24h TTL

    // Trigger revalidation
    revalidatePath(`/${slug}`)

    return NextResponse.json({
      slug,
      success: true,
      portfolioId: portfolio.id,
    })

  } catch (error) {
    console.error("Parse error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
