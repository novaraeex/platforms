import { NextRequest, NextResponse } from "next/server"
import { revalidatePath, revalidateTag } from "next/cache"

export async function POST(request: NextRequest) {
  try {
    const { slug, tag } = await request.json()

    if (!slug && !tag) {
      return NextResponse.json(
        { error: "Either slug or tag is required" },
        { status: 400 }
      )
    }

    if (slug) {
      revalidatePath(`/${slug}`)
      revalidatePath(`/s/${slug}`)
    }

    if (tag) {
      revalidateTag(tag)
    }

    return NextResponse.json({
      success: true,
      revalidated: true,
      timestamp: Date.now(),
    })

  } catch (error) {
    console.error("Revalidate error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
