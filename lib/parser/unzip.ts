import JSZip from "jszip"

export async function unzipLinkedIn(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const zip = await JSZip.loadAsync(buffer)
  const files = new Map<string, string>()
  for (const [name, file] of Object.entries(zip.files)) {
    if (!file.dir) files.set(name.split("/").pop()!, await file.async("string"))
  }
  return files
}
