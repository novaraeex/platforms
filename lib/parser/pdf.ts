import { PortfolioData, ExperienceSchema } from "./schema"
import { z } from "zod"

export async function parseLinkedInPDF(buffer: ArrayBuffer): Promise<Map<string, string>> {
  // For now, we'll use a simple text extraction approach
  // In a production environment, you'd want to use a proper PDF parsing library like pdf-parse or pdfjs-dist
  const text = await extractTextFromPDF(buffer)
  const files = new Map<string, string>()
  
  // Split the PDF content into logical sections
  files.set("Profile.txt", text)
  
  return files
}

async function extractTextFromPDF(buffer: ArrayBuffer): Promise<string> {
  // This is a simplified implementation
  // In production, you'd use a proper PDF library
  const decoder = new TextDecoder("utf-8")
  try {
    // Try to decode as text first (some PDFs might be simple text)
    return decoder.decode(buffer)
  } catch {
    // If that fails, return a structured template for manual parsing
    return generateLinkedInPDFTemplate()
  }
}

function generateLinkedInPDFTemplate(): string {
  return `LinkedIn Profile Data

=== CONTACT INFORMATION ===
Name: [Your Name]
Headline: [Your Professional Headline]
Location: [City, State/Country]
Email: [your.email@example.com]
LinkedIn: [https://linkedin.com/in/yourprofile]
Website: [https://yourwebsite.com] (optional)

=== SUMMARY ===
[Your professional summary/about section]

=== EXPERIENCE ===
[Company Name] – [Position Title]
[Start Date] – [End Date or Present]
[Location]
• [Achievement or responsibility 1]
• [Achievement or responsibility 2]
• [Achievement or responsibility 3]

[Previous Company] – [Previous Position]
[Start Date] – [End Date]
[Location]
• [Achievement or responsibility 1]
• [Achievement or responsibility 2]

=== EDUCATION ===
[University Name] – [Degree]
[Start Year] – [End Year]
[Location]
• [Relevant coursework or achievements]
• [GPA if applicable]

=== SKILLS ===
[Skill 1], [Skill 2], [Skill 3], [Skill 4], [Skill 5], [Skill 6], [Skill 7], [Skill 8]

=== PROJECTS ===
[Project Name]
[Date Range]
[Description of project and your role]
• [Key achievement or technology used]
• [Another achievement]

=== CERTIFICATIONS ===
[Certification Name]
[Issuing Organization]
[Date Issued] – [Date Expires if applicable]

=== ADDITIONAL INFORMATION ===
[Languages: English (Native), Spanish (Conversational)]
[Interests: Professional interests or hobbies]
[Awards: Professional awards or recognition]`
}

export function normalizeLinkedInPDFData(files: Map<string, string>): PortfolioData {
  const profileText = files.get("Profile.txt") || ""
  
  const data: PortfolioData = {
    name: extractName(profileText),
    summary: extractSummary(profileText),
    location: extractLocation(profileText),
    email: extractEmail(profileText),
    linkedin: extractLinkedIn(profileText),
    github: extractGitHub(profileText),
    skills: extractSkills(profileText),
    experience: extractExperience(profileText),
    education: extractEducation(profileText),
    projects: extractProjects(profileText),
    certifications: extractCertifications(profileText),
    recommendations: [],
  }
  
  return data
}

function extractName(text: string): string {
  const lines = text.split('\n')
  for (const line of lines) {
    if (line.includes('Name:') && !line.includes('Company Name:')) {
      return line.replace('Name:', '').trim()
    }
  }
  return ""
}

function extractSummary(text: string): string | undefined {
  const summaryMatch = text.match(/=== SUMMARY ===\n([\s\S]*?)(?=\n===|$)/)
  return summaryMatch?.[1]?.trim() || undefined
}

function extractLocation(text: string): string | undefined {
  const lines = text.split('\n')
  for (const line of lines) {
    if (line.includes('Location:')) {
      return line.replace('Location:', '').trim()
    }
  }
  return undefined
}

function extractEmail(text: string): string | undefined {
  const emailMatch = text.match(/Email:\s*([^\s\n]+@[^\s\n]+\.[^\s\n]+)/)
  return emailMatch?.[1] || undefined
}

function extractLinkedIn(text: string): string | undefined {
  const linkedinMatch = text.match(/LinkedIn:\s*(https:\/\/[^\s\n]+linkedin\.com[^\s\n]*)/)
  return linkedinMatch?.[1] || undefined
}

function extractGitHub(text: string): string | undefined {
  const githubMatch = text.match(/(?:Website|GitHub):\s*(https:\/\/[^\s\n]*github\.com[^\s\n]*)/)
  return githubMatch?.[1] || undefined
}

function extractSkills(text: string): string[] {
  const skillsMatch = text.match(/=== SKILLS ===\n([\s\S]*?)(?=\n===|$)/)
  if (skillsMatch) {
    const skillsText = skillsMatch[1].trim()
    return skillsText.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0)
  }
  return []
}

function extractExperience(text: string): z.infer<typeof ExperienceSchema>[] {
  const experienceMatch = text.match(/=== EXPERIENCE ===\n([\s\S]*?)(?=\n=== EDUCATION ===|\n=== SKILLS ===|\n=== PROJECTS ===|\n=== CERTIFICATIONS ===|$)/)
  if (!experienceMatch) return []
  
  const experiences: z.infer<typeof ExperienceSchema>[] = []
  const experienceText = experienceMatch[1]
  const entries = experienceText.split(/\n\n+/).filter(entry => entry.trim())
  
  for (const entry of entries) {
    const lines = entry.split('\n').filter(line => line.trim())
    if (lines.length >= 2) {
      const titleLine = lines[0]
      const dateLine = lines[1]
      const descriptionLines = lines.slice(2).filter(line => line.startsWith('•'))
      
      const titleMatch = titleLine.match(/(.+)\s*–\s*(.+)/)
      if (titleMatch) {
        const company = titleMatch[1].trim()
        const position = titleMatch[2].trim()
        
        const dateMatch = dateLine.match(/(.+?)\s*–\s*(.+)/)
        const startDate = dateMatch?.[1]?.trim() || ""
        const endDate = dateMatch?.[2]?.trim() || "Present"
        
        const description = descriptionLines.map(line => line.replace('•', '').trim()).join('\n')
        
        experiences.push({
          title: position,
          company,
          startDate,
          endDate: endDate === "Present" ? undefined : endDate,
          description: description || undefined,
        })
      }
    }
  }
  
  return experiences
}

function extractEducation(text: string): { school: string; degree?: string; field?: string; startDate?: string; endDate?: string }[] {
  const educationMatch = text.match(/=== EDUCATION ===\n([\s\S]*?)(?=\n=== SKILLS ===|\n=== PROJECTS ===|\n=== CERTIFICATIONS ===|\n=== ADDITIONAL ===|$)/)
  if (!educationMatch) return []
  
  const education: { school: string; degree?: string; field?: string; startDate?: string; endDate?: string }[] = []
  const educationText = educationMatch[1]
  const entries = educationText.split(/\n\n+/).filter(entry => entry.trim())
  
  for (const entry of entries) {
    const lines = entry.split('\n').filter(line => line.trim())
    if (lines.length >= 2) {
      const degreeLine = lines[0]
      const dateLine = lines[1]
      
      const degreeMatch = degreeLine.match(/(.+)\s*–\s*(.+)/)
      if (degreeMatch) {
        const school = degreeMatch[1].trim()
        const degree = degreeMatch[2].trim()
        
        const dateMatch = dateLine.match(/(\d{4})\s*–\s*(\d{4}|Present)/)
        const startYear = dateMatch?.[1] || ""
        const endYear = dateMatch?.[2] === "Present" ? undefined : dateMatch?.[2]
        
        education.push({
          school,
          degree,
          startDate: startYear,
          endDate: endYear,
        })
      }
    }
  }
  
  return education
}

function extractProjects(text: string): { title: string; description?: string; url?: string }[] {
  const projectsMatch = text.match(/=== PROJECTS ===\n([\s\S]*?)(?=\n=== CERTIFICATIONS ===|\n=== ADDITIONAL ===|$)/)
  if (!projectsMatch) return []
  
  const projects: { title: string; description?: string; url?: string }[] = []
  const projectsText = projectsMatch[1]
  const entries = projectsText.split(/\n\n+/).filter(entry => entry.trim())
  
  for (const entry of entries) {
    const lines = entry.split('\n').filter(line => line.trim())
    if (lines.length >= 2) {
      const name = lines[0].trim()
      const dateLine = lines[1]?.trim() || ""
      const descriptionLines = lines.slice(2).filter(line => line.startsWith('•'))
      
      const description = descriptionLines.map(line => line.replace('•', '').trim()).join('\n')
      
      projects.push({
        title: name,
        description: description || undefined,
      })
    }
  }
  
  return projects
}

function extractCertifications(text: string): { name: string; issuer?: string; date?: string }[] {
  const certificationsMatch = text.match(/=== CERTIFICATIONS ===\n([\s\S]*?)(?=\n=== ADDITIONAL ===|$)/)
  if (!certificationsMatch) return []
  
  const certifications: { name: string; issuer?: string; date?: string }[] = []
  const certificationsText = certificationsMatch[1]
  const entries = certificationsText.split(/\n\n+/).filter(entry => entry.trim())
  
  for (const entry of entries) {
    const lines = entry.split('\n').filter(line => line.trim())
    if (lines.length >= 2) {
      const name = lines[0].trim()
      const issuer = lines[1].trim()
      const dateLine = lines[2]?.trim() || ""
      
      certifications.push({
        name,
        issuer,
        date: dateLine,
      })
    }
  }
  
  return certifications
}
