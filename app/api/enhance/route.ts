import { NextRequest, NextResponse } from "next/server"
import { enhancePortfolioData } from "@/lib/ai/enhance"
import type { PortfolioData } from "@/lib/parser/schema"

export async function POST(request: NextRequest) {
  try {
    const { parsedData } = await request.json() as { parsedData: PortfolioData }

    if (!parsedData) {
      return NextResponse.json(
        { error: "parsedData is required" },
        { status: 400 }
      )
    }

    const enhancedData = await enhancePortfolioData(parsedData)

    return NextResponse.json({
      success: true,
      enhancedData,
    })

  } catch (error) {
    console.error("Enhance error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
