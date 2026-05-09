import { generateText } from "ai"
import { openrouter } from "@openrouter/ai-sdk-provider"
import { ENHANCEMENT_SYSTEM_PROMPT } from "./prompts"
import type { PortfolioData } from "../parser/schema"

export async function enhancePortfolioData(parsedData: PortfolioData): Promise<PortfolioData> {
  console.log('Starting AI enhancement with data:', {
    name: parsedData.name,
    hasSummary: !!parsedData.summary,
    experienceCount: parsedData.experience.length,
    projectsCount: parsedData.projects.length,
    skillsCount: parsedData.skills.length
  })
  
  try {
    // Try AI enhancement first with more comprehensive data
    const response = await generateText({
      model: openrouter("openrouter/free"),
      system: ENHANCEMENT_SYSTEM_PROMPT,
      prompt: JSON.stringify({
        name: parsedData.name,
        headline: parsedData.headline,
        summary: parsedData.summary,
        location: parsedData.location,
        email: parsedData.email,
        linkedin: parsedData.linkedin,
        github: parsedData.github,
        experience: parsedData.experience,
        projects: parsedData.projects,
        education: parsedData.education,
        skills: parsedData.skills,
        certifications: parsedData.certifications,
      }),
    })

    console.log('AI response received:', response.text.substring(0, 200))

    // Better JSON parsing with error handling
    let enhancedData: Partial<PortfolioData>
    try {
      enhancedData = JSON.parse(response.text) as Partial<PortfolioData>
      console.log('AI enhancement successful:', {
        hasName: !!enhancedData.name,
        hasSummary: !!enhancedData.summary,
        experienceCount: enhancedData.experience?.length || 0,
        projectsCount: enhancedData.projects?.length || 0,
        skillsCount: enhancedData.skills?.length || 0
      })
    } catch (parseError) {
      console.warn("Failed to parse AI response as JSON:", parseError)
      console.warn("Raw AI response:", response.text)
      // If JSON parsing fails, apply minimal deterministic enhancement
      return applyMinimalDeterministicEnhancements(parsedData)
    }
    
    // Validate that enhancedData is an object
    if (typeof enhancedData !== 'object' || enhancedData === null) {
      console.warn("AI response is not a valid object:", enhancedData)
      return applyMinimalDeterministicEnhancements(parsedData)
    }
    
    // Merge enhanced data with original, preferring AI enhancements
    const result = {
      ...parsedData,
      name: enhancedData.name ?? parsedData.name,
      headline: enhancedData.headline ?? parsedData.headline,
      summary: enhancedData.summary ?? parsedData.summary,
      location: enhancedData.location ?? parsedData.location,
      email: enhancedData.email ?? parsedData.email,
      linkedin: enhancedData.linkedin ?? parsedData.linkedin,
      github: enhancedData.github ?? parsedData.github,
      experience: enhancedData.experience ?? parsedData.experience,
      projects: enhancedData.projects ?? parsedData.projects,
      education: enhancedData.education ?? parsedData.education,
      skills: enhancedData.skills ?? parsedData.skills,
      certifications: enhancedData.certifications ?? parsedData.certifications,
    }

    console.log('Final enhanced result:', {
      name: result.name,
      hasSummary: !!result.summary,
      experienceCount: result.experience.length,
      projectsCount: result.projects.length,
      skillsCount: result.skills.length
    })

    // Return AI-enhanced result (no fallback deterministic enhancement)
    return result
    
  } catch (error) {
    console.warn("AI enhancement failed, using minimal deterministic enhancement:", error)
    // On any failure, apply minimal deterministic enhancements
    return applyMinimalDeterministicEnhancements(parsedData)
  }
}

function applyMinimalDeterministicEnhancements(data: PortfolioData): PortfolioData {
  const enhanced = { ...data }

  // Only enhance existing text minimally - no content generation
  
  // Enhance summary only if it exists and needs formatting improvement
  if (enhanced.summary && enhanced.summary.length > 0) {
    enhanced.summary = enhanceTextFormatting(enhanced.summary)
  }

  // Enhance experience descriptions only if they exist and need formatting
  enhanced.experience = enhanced.experience.map(exp => ({
    ...exp,
    description: exp.description ? enhanceTextFormatting(exp.description) : exp.description
  }))

  // Enhance project descriptions only if they exist and need formatting
  enhanced.projects = enhanced.projects.map(project => ({
    ...project,
    description: project.description ? enhanceTextFormatting(project.description) : project.description
  }))

  // Only extract skills from existing text if none exist
  if (enhanced.skills.length === 0) {
    enhanced.skills = extractSkillsFromExperience(enhanced)
  }

  // Do NOT modify education, certifications, headline, location - keep only real parsed data

  return enhanced
}

function enhanceTextFormatting(text: string): string {
  // Only improve formatting of existing text
  if (!text || text.trim().length === 0) {
    return text
  }
  
  // Basic formatting improvements
  let formatted = text
    .replace(/\s+/g, ' ') // Remove extra spaces
    .replace(/\.\s*\.\s*\./g, '.') // Remove multiple periods
    .replace(/\n\s*\n\s*\n/g, '\n\n') // Remove excessive line breaks
    .trim()
  
  // Split into paragraphs if it's one long paragraph
  if (formatted.length > 200 && !formatted.includes('\n')) {
    const sentences = formatted.split('. ')
    const paragraphs = []
    let currentParagraph = ''
    
    for (const sentence of sentences) {
      if (currentParagraph.length + sentence.length > 150) {
        if (currentParagraph) {
          paragraphs.push(currentParagraph.trim())
          currentParagraph = sentence
        } else {
          currentParagraph = sentence
        }
      } else {
        currentParagraph += (currentParagraph ? '. ' : '') + sentence
      }
    }
    
    if (currentParagraph) {
      paragraphs.push(currentParagraph.trim())
    }
    
    formatted = paragraphs.join('\n\n')
  }
  
  return formatted
}

function enhanceSummary(existingSummary: string | undefined, data: PortfolioData): string {
  // Only enhance if summary already exists and has content
  if (!existingSummary || existingSummary.trim().length === 0) {
    return existingSummary || ""
  }
  
  // If summary is already substantial, return as-is
  if (existingSummary.length > 50) {
    return existingSummary
  }
  
  // Only enhance based on real experience data
  const experiences = data.experience.slice(0, 2)
  const skills = data.skills.slice(0, 5)
  
  if (experiences.length === 0) {
    // No experience data to enhance with, return original
    return existingSummary
  }

  const latestRole = experiences[0]
  const summaryParts = [
    existingSummary,
    skills.length > 0 ? `Skills include ${skills.slice(0, 3).join(", ")}` : ""
  ].filter(Boolean)
  
  return summaryParts.join(". ")
}

function enhanceDescription(description: string | undefined, title: string, company: string): string {
  // Only enhance if description already exists
  if (!description || description.trim().length === 0) {
    return description || ""
  }
  
  // If description is already substantial, return as-is
  if (description.length > 30) {
    return description
  }
  
  // Only enhance existing descriptions slightly, never generate fake content
  return description
}

function extractSkillsFromExperience(data: PortfolioData): string[] {
  const skills = new Set<string>()
  
  // Only extract skills that are explicitly mentioned in real text
  const commonSkills = [
    "JavaScript", "TypeScript", "React", "Node.js", "Python", "Java", "SQL", 
    "HTML", "CSS", "Git", "Docker", "AWS", "Azure", "MongoDB", "PostgreSQL",
    "REST APIs", "GraphQL", "Agile", "Scrum", "CI/CD", "Testing", "DevOps"
  ]
  
  // Extract from experience descriptions only if they exist
  data.experience.forEach(exp => {
    if (exp.description && exp.description.trim().length > 0) {
      commonSkills.forEach(skill => {
        if (exp.description!.toLowerCase().includes(skill.toLowerCase())) {
          skills.add(skill)
        }
      })
    }
  })
  
  // Extract from project descriptions only if they exist
  data.projects.forEach(project => {
    if (project.description && project.description.trim().length > 0) {
      commonSkills.forEach(skill => {
        if (project.description!.toLowerCase().includes(skill.toLowerCase())) {
          skills.add(skill)
        }
      })
    }
  })
  
  return Array.from(skills)
}

