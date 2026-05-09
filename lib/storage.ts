import { put, del } from "@vercel/blob"

export async function uploadPhoto(
  file: File | Buffer,
  filename: string,
  slug: string
): Promise<{ url: string; downloadUrl: string }> {
  const blob = await put(`photos/${slug}/${filename}`, file, {
    access: "public",
  })

  return {
    url: blob.url,
    downloadUrl: blob.downloadUrl,
  }
}

export async function deletePhoto(url: string): Promise<void> {
  try {
    await del(url)
  } catch (error) {
    console.warn("Failed to delete photo:", error)
    // Don't throw error - deletion failure shouldn't block the main flow
  }
}

export function resizeImage(file: File, maxSize: number = 800): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")!
    const img = new Image()

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img
      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = (height * maxSize) / width
          width = maxSize
        } else {
          width = (width * maxSize) / height
          height = maxSize
        }
      }

      // Resize and crop to square
      canvas.width = maxSize
      canvas.height = maxSize
      const size = Math.min(width, height)
      const x = (width - size) / 2
      const y = (height - size) / 2

      ctx.drawImage(img, x, y, size, size, 0, 0, maxSize, maxSize)

      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
      }, "image/jpeg", 0.8)
    }

    img.src = URL.createObjectURL(file)
  })
}
