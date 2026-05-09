import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { put } from "@vercel/blob"
import { prisma } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const slug = formData.get("slug") as string

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    if (!slug) {
      return NextResponse.json(
        { error: "Slug is required" },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, and WebP are allowed." },
        { status: 400 }
      )
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB." },
        { status: 400 }
      )
    }

    // Upload to Vercel Blob
    const blob = await put(`photos/${slug}/${file.name}`, file, {
      access: "public",
    })

    // Update portfolio with photo URL
    const portfolio = await prisma.portfolio.update({
      where: { slug },
      data: { photoUrl: blob.url },
    })

    // Trigger revalidation
    revalidatePath(`/${slug}`)

    return NextResponse.json({
      success: true,
      photoUrl: blob.url,
    })

  } catch (error) {
    console.error("Photo upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
