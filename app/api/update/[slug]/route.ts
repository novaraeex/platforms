import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { redis } from "@/lib/redis"
import { revalidatePath } from "next/cache"
import { unzipLinkedIn } from "@/lib/parser/unzip"
import { parseCSV } from "@/lib/parser/csv"
import { normalizeLinkedInData } from "@/lib/parser/normalize"
import { enhancePortfolioData } from "@/lib/ai/enhance"
import { PortfolioDataSchema } from "@/lib/parser/schema"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const formData = await request.formData()
    const file = formData.get("file") as File
    const editToken = formData.get("editToken") as string

    if (!file || !file.name.endsWith(".zip")) {
      return NextResponse.json(
        { error: "Please upload a valid ZIP file" },
        { status: 400 }
      )
    }

    if (!editToken) {
      return NextResponse.json(
        { error: "Edit token is required" },
        { status: 400 }
      )
    }

    // Find portfolio and validate edit token
    const portfolio = await prisma.portfolio.findUnique({
      where: { slug }
    })

    if (!portfolio) {
      return NextResponse.json(
        { error: "Portfolio not found" },
        { status: 404 }
      )
    }

    // Hash the provided token and compare
    const encoder = new TextEncoder()
    const data = encoder.encode(editToken)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const providedHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    if (providedHash !== portfolio.editTokenHash) {
      return NextResponse.json(
        { error: "Invalid edit token" },
        { status: 401 }
      )
    }

    // Unzip and parse
    const buffer = await file.arrayBuffer()
    const files = await unzipLinkedIn(buffer)
    
    // Normalize data
    const parsedData = normalizeLinkedInData(files)
    
    // Validate with Zod
    const validationResult = PortfolioDataSchema.safeParse(parsedData)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Failed to parse LinkedIn data",
          details: validationResult.error.issues
        },
        { status: 400 }
      )
    }

    // AI enhancement (with fallback)
    const enhancedData = await enhancePortfolioData(validationResult.data)

    // Update portfolio
    const updatedPortfolio = await prisma.portfolio.update({
      where: { slug },
      data: {
        rawData: files,
        parsedData: validationResult.data,
        enhancedData,
      },
    })

    // Trigger revalidation
    revalidatePath(`/${slug}`)

    return NextResponse.json({
      success: true,
      portfolioId: updatedPortfolio.id,
      message: "Portfolio updated successfully"
    })

  } catch (error) {
    console.error("Update error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
