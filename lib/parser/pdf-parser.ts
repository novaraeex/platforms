import { promises as fs } from "fs"
import { v4 as uuidv4 } from "uuid"
import PDFParser from "pdf2json"
import { PortfolioData, ExperienceSchema } from "./schema"
import { z } from "zod"

export async function parsePDFWithPDF2JSON(file: File): Promise<string> {
  const fileName = uuidv4()
  const tempFilePath = `/tmp/${fileName}.pdf`
  
  try {
    // Write file to temp location
    const fileBuffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(tempFilePath, fileBuffer)
    
    // Parse PDF
    const pdfParser = new (PDFParser as any)(null, 1)
    let parsedText = ""
    
    return new Promise((resolve, reject) => {
      pdfParser.on("pdfParser_dataError", (errData: any) => {
        console.error("PDF parsing error:", errData.parserError)
        reject(errData.parserError)
      })
      
      pdfParser.on("pdfParser_dataReady", () => {
        parsedText = (pdfParser as any).getRawTextContent()
        resolve(parsedText)
      })
      
      pdfParser.loadPDF(tempFilePath)
    })
  } catch (error) {
    console.error("Error parsing PDF:", error)
    throw error
  } finally {
    // Clean up temp file
    try {
      await fs.unlink(tempFilePath)
    } catch (error) {
      console.error("Error cleaning up temp file:", error)
    }
  }
}

export function normalizePDFTextToPortfolioData(pdfText: string): PortfolioData {
  const lines = pdfText.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  
  const data: PortfolioData = {
    name: extractName(lines),
    summary: extractSummary(lines),
    location: extractLocation(lines),
    email: extractEmail(lines),
    linkedin: extractLinkedIn(lines),
    github: extractGitHub(lines),
    skills: extractSkills(lines),
    experience: extractExperience(lines),
    education: extractEducation(lines),
    projects: extractProjects(lines),
    certifications: extractCertifications(lines),
    recommendations: [],
  }
  
  return data
}

function extractName(lines: string[]): string {
  // Look for name patterns (usually at the beginning, often larger/bold)
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i]
    // Skip common header text
    if (line.match(/^(resume|cv|curriculum vitae)$/i)) continue
    // Skip contact info lines
    if (line.match(/^(email|phone|address|linkedin|github)/i)) continue
    // Skip single character lines
    if (line.length < 2) continue
    
    // If it looks like a name (2-4 words, no special characters except spaces and hyphens)
    if (line.match(/^[A-Za-z][A-Za-z\s\-]{2,50}$/) && line.split(' ').length <= 4) {
      return line
    }
  }
  return ""
}

function extractEmail(lines: string[]): string | undefined {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  for (const line of lines) {
    const match = line.match(emailRegex)
    if (match && match[0]) {
      return match[0]
    }
  }
  return undefined
}

function extractPhone(lines: string[]): string | undefined {
  const phoneRegex = /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/
  for (const line of lines) {
    const match = line.match(phoneRegex)
    if (match) {
      return match[0]
    }
  }
  return undefined
}

function extractLocation(lines: string[]): string | undefined {
  // Look for location patterns (city, state, country)
  const locationPatterns = [
    /\b[A-Za-z\s]+,\s*[A-Za-z\s]{2,}\b/, // City, State
    /\b[A-Za-z\s]+,\s*[A-Za-z\s]{2,},\s*[A-Za-z]{2}\b/, // City, State, Country
  ]
  
  for (const line of lines) {
    for (const pattern of locationPatterns) {
      const match = line.match(pattern)
      if (match && !line.match(/^(email|phone|linkedin|github)/i)) {
        return match[0]
      }
    }
  }
  return undefined
}

function extractLinkedIn(lines: string[]): string | undefined {
  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w\-]+/g
  for (const line of lines) {
    const match = line.match(linkedinRegex)
    if (match) {
      return match[0].startsWith('http') ? match[0] : `https://${match[0]}`
    }
  }
  return undefined
}

function extractGitHub(lines: string[]): string | undefined {
  const githubRegex = /(?:https?:\/\/)?(?:www\.)?github\.com\/[\w\-]+/g
  for (const line of lines) {
    const match = line.match(githubRegex)
    if (match) {
      return match[0].startsWith('http') ? match[0] : `https://${match[0]}`
    }
  }
  return undefined
}

function extractSummary(lines: string[]): string | undefined {
  // Look for summary/objective sections
  let summaryStart = -1
  let summaryEnd = -1
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    if (line.match(/^(summary|objective|about|profile)$/)) {
      summaryStart = i + 1
      continue
    }
    
    if (summaryStart !== -1) {
      // Stop at next section header
      if (line.match(/^(experience|education|skills|projects|certifications|employment|work)$/)) {
        summaryEnd = i
        break
      }
    }
  }
  
  if (summaryStart !== -1) {
    const endIdx = summaryEnd === -1 ? Math.min(summaryStart + 5, lines.length) : summaryEnd
    return lines.slice(summaryStart, endIdx).join(' ').trim()
  }
  
  return undefined
}

function extractSkills(lines: string[]): string[] {
  const skills: string[] = []
  let inSkillsSection = false
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    
    if (line.match(/^(skills|technical skills|competencies|technologies)$/)) {
      inSkillsSection = true
      continue
    }
    
    if (inSkillsSection) {
      // Stop at next section
      if (line.match(/^(experience|education|projects|certifications|employment|work)$/)) {
        break
      }
      
      // Extract skills from the line
      const skillsInLine = line.split(/[,•\-\*\/]/)
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0 && skill.length < 50)
        .filter(skill => !skill.match(/^(and|or|with|including|such as)$/i))
      
      skills.push(...skillsInLine)
    }
  }
  
  return [...new Set(skills)].slice(0, 20) // Remove duplicates and limit to 20 skills
}

function extractExperience(lines: string[]): z.infer<typeof ExperienceSchema>[] {
  const experiences: z.infer<typeof ExperienceSchema>[] = []
  let inExperienceSection = false
  let currentExperience: Partial<z.infer<typeof ExperienceSchema>> = {}
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lineLower = line.toLowerCase()
    
    if (lineLower.match(/^(experience|employment|work history|professional experience)$/)) {
      inExperienceSection = true
      continue
    }
    
    if (inExperienceSection) {
      // Stop at next section
      if (lineLower.match(/^(education|skills|projects|certifications|summary|objective)$/)) {
        if (currentExperience.title && currentExperience.company) {
          experiences.push(currentExperience as z.infer<typeof ExperienceSchema>)
        }
        break
      }
      
      // Look for date patterns (start/end dates)
      const dateMatch = line.match(/(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}|\w+\s+\d{4})\s*[-–—]\s*(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}|\w+\s+\d{4}|present|current)/i)
      if (dateMatch) {
        if (currentExperience.title && currentExperience.company) {
          experiences.push(currentExperience as z.infer<typeof ExperienceSchema>)
        }
        
        currentExperience = {
          startDate: dateMatch[1],
          endDate: dateMatch[2]?.toLowerCase() === 'present' ? undefined : dateMatch[2]
        }
        continue
      }
      
      // Look for company and title patterns
      if (currentExperience.startDate && !currentExperience.company) {
        // This might be the company name
        if (line.length > 3 && !line.match(/^(at|in|for|from)$/i)) {
          currentExperience.company = line
        }
      } else if (currentExperience.company && !currentExperience.title) {
        // This might be the title
        if (line.length > 3 && !line.match(/^(at|in|for|from)$/i)) {
          currentExperience.title = line
        }
      }
    }
  }
  
  // Add the last experience if it has required fields
  if (currentExperience.title && currentExperience.company) {
    experiences.push(currentExperience as z.infer<typeof ExperienceSchema>)
  }
  
  return experiences
}

function extractEducation(lines: string[]): { school: string; degree?: string; field?: string; startDate?: string; endDate?: string }[] {
  const education: { school: string; degree?: string; field?: string; startDate?: string; endDate?: string }[] = []
  let inEducationSection = false
  let currentEducation: any = {}
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lineLower = line.toLowerCase()
    
    if (lineLower.match(/^(education|academic|university|college)$/)) {
      inEducationSection = true
      continue
    }
    
    if (inEducationSection) {
      // Stop at next section
      if (lineLower.match(/^(experience|skills|projects|certifications|summary|objective)$/)) {
        if (currentEducation.school) {
          education.push(currentEducation)
        }
        break
      }
      
      // Look for date patterns
      const dateMatch = line.match(/(\d{4}|\w+\s+\d{4})\s*[-–—]\s*(\d{4}|\w+\s+\d{4}|present|current)/i)
      if (dateMatch) {
        if (currentEducation.school) {
          education.push(currentEducation)
        }
        
        currentEducation = {
          startDate: dateMatch[1],
          endDate: dateMatch[2]?.toLowerCase() === 'present' ? undefined : dateMatch[2]
        }
        continue
      }
      
      // Look for school names (usually contain university, college, institute, etc.)
      if (lineLower.match(/(university|college|institute|school|academy)/) && !currentEducation.school) {
        currentEducation.school = line
      } else if (currentEducation.school && !currentEducation.degree) {
        // This might be the degree
        if (line.match(/(bachelor|master|phd|associate|degree|diploma|certificate)/i)) {
          currentEducation.degree = line
        }
      }
    }
  }
  
  // Add the last education entry
  if (currentEducation.school) {
    education.push(currentEducation)
  }
  
  return education
}

function extractProjects(lines: string[]): { title: string; description?: string; url?: string }[] {
  const projects: { title: string; description?: string; url?: string }[] = []
  let inProjectsSection = false
  let currentProject: any = {}
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lineLower = line.toLowerCase()
    
    if (lineLower.match(/^(projects|portfolio|work|personal projects)$/)) {
      inProjectsSection = true
      continue
    }
    
    if (inProjectsSection) {
      // Stop at next section
      if (lineLower.match(/^(experience|education|skills|certifications|summary|objective)$/)) {
        if (currentProject.title) {
          projects.push(currentProject)
        }
        break
      }
      
      // Look for URLs
      if (line.match(/https?:\/\/.+/) && currentProject.title) {
        currentProject.url = line.match(/https?:\/\/.+/)![0]
        continue
      }
      
      // Look for project titles (usually before descriptions)
      if (!currentProject.title && line.length > 3 && !line.match(/^(at|in|for|from|using|with)$/i)) {
        currentProject.title = line
      } else if (currentProject.title && !currentProject.description) {
        // This might be the description
        currentProject.description = line
        projects.push(currentProject)
        currentProject = {}
      }
    }
  }
  
  // Add the last project if it has a title
  if (currentProject.title) {
    projects.push(currentProject)
  }
  
  return projects
}

function extractCertifications(lines: string[]): { name: string; issuer?: string; date?: string }[] {
  const certifications: { name: string; issuer?: string; date?: string }[] = []
  let inCertificationsSection = false
  let currentCert: any = {}
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lineLower = line.toLowerCase()
    
    if (lineLower.match(/^(certifications|certificates|licenses|credentials)$/)) {
      inCertificationsSection = true
      continue
    }
    
    if (inCertificationsSection) {
      // Stop at next section
      if (lineLower.match(/^(experience|education|skills|projects|summary|objective)$/)) {
        if (currentCert.name) {
          certifications.push(currentCert)
        }
        break
      }
      
      // Look for date patterns
      const dateMatch = line.match(/(\d{4}|\w+\s+\d{4})/)
      if (dateMatch && currentCert.name) {
        currentCert.date = dateMatch[1]
        certifications.push(currentCert)
        currentCert = {}
        continue
      }
      
      // Look for issuer names
      if (lineLower.match(/(coursera|udemy|edx|aws|google|microsoft|oracle|ibm)/) && currentCert.name) {
        currentCert.issuer = line
      } else if (!currentCert.name && line.length > 3) {
        // This might be the certification name
        currentCert.name = line
      }
    }
  }
  
  // Add the last certification if it has a name
  if (currentCert.name) {
    certifications.push(currentCert)
  }
  
  return certifications
}
