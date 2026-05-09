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
  
  console.log('PDF parsing - Total lines:', lines.length)
  console.log('PDF parsing - Sample lines:', lines.slice(0, 10))
  
  const data: PortfolioData = {
    name: extractName(lines),
    headline: extractHeadline(lines),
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
  
  console.log('PDF parsing - Extracted data:', {
    name: data.name,
    hasSummary: !!data.summary,
    experienceCount: data.experience.length,
    projectsCount: data.projects.length,
    skillsCount: data.skills.length,
    educationCount: data.education.length
  })
  
  return data
}

function extractName(lines: string[]): string {
  // Look for name patterns - more flexible approach
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i]
    
    // Skip common header text and contact info
    if (line.match(/^(resume|cv|curriculum vitae|summary|objective|about|profile|key|projects|experience|education|skills|certifications|employment|work|history|portfolio|personal)$/i)) continue
    if (line.match(/^(email|phone|address|linkedin|github|contact|tel|mobile)$/i)) continue
    if (line.match(/^(page|section|chapter|article|built|complete|full-stack|developed|created|designed|implemented|architected)$/i)) continue
    
    // Skip single character lines or very short lines
    if (line.length < 2) continue
    
    // Skip lines that are clearly not names (too many special characters)
    if (line.match(/^[0-9\W\-_]+$/)) continue
    
    // Skip lines that look like project descriptions or technical content
    if (line.match(/\b(template|website|application|platform|system|tool|framework|library|api|database|server|client|frontend|backend)\b/i)) continue
    if (line.match(/\b(built|developed|created|designed|implemented|architected|launched|deployed|released|published)\b/i)) continue
    
    // More flexible name patterns
    // 2-4 words, mix of letters and spaces/hyphens
    if (line.match(/^[A-Za-z][A-Za-z\s\-\.']{2,60}$/) && line.split(' ').length <= 6) {
      // Check if it has at least 2 letters (not just numbers/symbols)
      const letterCount = (line.match(/[A-Za-z]/g) || []).length
      if (letterCount >= 3) {
        return line
      }
    }
    
    // Check for common name patterns with titles
    if (line.match(/\b(Mr|Ms|Mrs|Dr|Prof)\s+[A-Za-z][A-Za-z\s]{2,50}$/)) {
      return line
    }
  }
  
  // If no clear name found, try to find the first line with reasonable name-like content
  for (const line of lines) {
    if (line.length >= 3 && line.length <= 50 && line.match(/^[A-Za-z][A-Za-z\s\-\.']+/)) {
      const letterCount = (line.match(/[A-Za-z]/g) || []).length
      if (letterCount >= 3) {
        return line
      }
    }
  }
  
  return ""
}

function extractHeadline(lines: string[]): string | undefined {
  // Look for headline patterns - usually near the top
  for (let i = 0; i < Math.min(15, lines.length); i++) {
    const line = lines[i]
    
    // Skip name and contact info
    if (line.match(/^(email|phone|address|linkedin|github|contact|tel|mobile)$/i)) continue
    if (line.match(/^(resume|cv|curriculum vitae)$/i)) continue
    
    // Look for professional headlines
    if (line.match(/\b(software|web|full[-\s]?stack|front[-\s]?end|back[-\s]?end|mobile|data|machine[-\s]?learning|ai|devops|product|project|technical)\s+(engineer|developer|architect|designer|manager|consultant|specialist|analyst)\b/i)) {
      return line
    }
    
    // Look for other professional titles
    if (line.match(/\b(senior|lead|principal|staff|junior|associate)\s+(engineer|developer|designer|manager|consultant|specialist|analyst)\b/i)) {
      return line
    }
    
    // Look for company + role patterns
    if (line.match(/\b(at|@)\s+[A-Za-z][A-Za-z\s&]+$/i)) {
      return line
    }
  }
  
  return undefined
}

function extractSummary(lines: string[]): string | undefined {
  // Look for summary sections
  let summaryLines: string[] = []
  let inSummarySection = false
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    // Check if we're entering a summary section
    if (line.match(/^(summary|about|profile|objective|professional\s+summary|overview|bio)$/i)) {
      inSummarySection = true
      continue
    }
    
    // Check if we're leaving the summary section
    if (inSummarySection && line.match(/^(experience|education|skills|projects|certifications|employment|work|history)$/i)) {
      break
    }
    
    // Collect summary lines
    if (inSummarySection && line.length > 10) {
      summaryLines.push(line)
    }
  }
  
  // If no formal summary section, look for summary-like content near the top
  if (summaryLines.length === 0) {
    for (let i = 2; i < Math.min(8, lines.length); i++) {
      const line = lines[i]
      // Skip contact info and section headers
      if (line.match(/^(email|phone|address|linkedin|github|contact|experience|education|skills|projects|certifications)$/i)) continue
      if (line.match(/\b(at|@)\s+[A-Za-z]/i)) continue // Skip "@ company" lines
      
      // Look for descriptive sentences
      if (line.length > 20 && line.match(/\./)) {
        summaryLines.push(line)
      }
    }
  }
  
  return summaryLines.length > 0 ? summaryLines.join(' ') : undefined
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

function extractSkills(lines: string[]): string[] {
  const skills: string[] = []
  let inSkillsSection = false
  
  // Common technical skills to look for throughout the document
  const commonSkills = [
    "JavaScript", "TypeScript", "React", "Vue", "Angular", "Node.js", "Express", "Next.js",
    "Python", "Java", "C++", "C#", "Ruby", "Go", "Rust", "PHP", "Swift", "Kotlin",
    "HTML", "CSS", "SASS", "SCSS", "Tailwind", "Bootstrap", "jQuery",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "Supabase",
    "AWS", "Azure", "Google Cloud", "GCP", "Docker", "Kubernetes", "CI/CD", "Jenkins",
    "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence", "Slack",
    "REST", "GraphQL", "API", "Microservices", "Serverless", "Lambda",
    "Machine Learning", "AI", "Data Science", "TensorFlow", "PyTorch",
    "Agile", "Scrum", "Kanban", "Waterfall", "DevOps", "Testing",
    "Unit Testing", "Integration Testing", "E2E Testing", "Jest", "Cypress",
    "Webpack", "Vite", "Babel", "ESLint", "Prettier", "npm", "yarn"
  ]
  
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
  
  // Also search for skills throughout the entire document
  const allText = lines.join(' ').toLowerCase()
  commonSkills.forEach(skill => {
    if (allText.includes(skill.toLowerCase()) && !skills.includes(skill)) {
      skills.push(skill)
    }
  })
  
  return [...new Set(skills)].slice(0, 30) // Remove duplicates and limit to 30 skills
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
    
    // Detect project section headers
    if (lineLower.match(/^(projects|portfolio|work|personal projects|key projects|project|open source|opensource)$/)) {
      inProjectsSection = true
      continue
    }
    
    if (inProjectsSection) {
      // Stop at next section
      if (lineLower.match(/^(experience|education|skills|certifications|summary|objective|employment|work history)$/)) {
        if (currentProject.title || currentProject.description) {
          projects.push(currentProject)
        }
        break
      }
    }
    
    // Look for project indicators throughout the document
    const isProjectLine = 
      lineLower.match(/\b(built|created|developed|designed|implemented|architected|launched|deployed|released|published|made|crafted)\b/) ||
      lineLower.match(/\b(template|website|application|platform|system|tool|framework|library|api|database|server|client|frontend|backend|dashboard|ui|interface)\b/) ||
      lineLower.match(/\b(full-stack|mobile|web|desktop|e-commerce|saas|startup|product|service)\b/) ||
      line.match(/https?:\/\/.+/) // URLs
    
    if (isProjectLine) {
      // Look for URLs first
      const urlMatch = line.match(/https?:\/\/[^\s]+/)
      if (urlMatch && !currentProject.url) {
        currentProject.url = urlMatch[0]
      }
      
      // Extract project title (first part before description)
      let title = line
      let description = ""
      
      // If line contains a URL, split it
      if (urlMatch) {
        const parts = line.split(urlMatch[0])
        title = parts[0].trim()
        description = parts[1]?.trim() || ""
      }
      // If line is long, try to split title and description
      else if (line.length > 100) {
        const sentences = line.split(/[.!?]/)
        if (sentences.length > 1) {
          title = sentences[0].trim()
          description = sentences.slice(1).join('.').trim()
        }
      }
      
      // Clean up the title
      title = title.replace(/^[•\-\*]\s*/, '').trim()
      
      if (title && title.length > 5) {
        if (!currentProject.title) {
          currentProject.title = title
          if (description) {
            currentProject.description = description
          }
        } else if (!currentProject.description && description) {
          currentProject.description = description
        }
        
        // If we have both title and URL, or title and description, save the project
        if ((currentProject.title && currentProject.url) || (currentProject.title && currentProject.description)) {
          projects.push({...currentProject})
          currentProject = {}
        }
      }
    }
  }
  
  // Add any remaining project
  if (currentProject.title || currentProject.description) {
    projects.push(currentProject)
  }
  
  // Also look for standalone project patterns
  for (const line of lines) {
    if (line.match(/https?:\/\/.+/) && !projects.some(p => p.url === line.match(/https?:\/\/.+/)![0])) {
      const urlMatch = line.match(/https?:\/\/.+/)![0]
      const title = line.replace(urlMatch, '').replace(/^[•\-\*]\s*/, '').trim()
      if (title && title.length > 5) {
        projects.push({ title, url: urlMatch })
      }
    }
  }
  
  return projects.slice(0, 10) // Limit to 10 projects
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
