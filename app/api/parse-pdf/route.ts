import { NextRequest, NextResponse } from "next/server"
import { parsePDFWithPDF2JSON } from "@/lib/parser/pdf-parser"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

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
    let pdfText: string
    
    try {
      pdfText = await parsePDFWithPDF2JSON(file)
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

    // Return the raw extracted text
    return NextResponse.json({
      success: true,
      text: pdfText,
      fileName: file.name,
      fileSize: file.size
    })

  } catch (error) {
    console.error("PDF parsing error:", error)
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: "Failed to process the PDF file"
      },
      { status: 500 }
    )
  }
}
