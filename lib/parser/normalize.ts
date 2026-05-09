import { parseCSV } from "./csv"
import type { PortfolioData } from "./schema"

export function normalizeLinkedInData(files: Map<string, string>): PortfolioData {
  const data: PortfolioData = {
    name: "",
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    recommendations: [],
  }

  // Parse Profile.csv
  if (files.has("Profile.csv")) {
    try {
      const profiles = parseCSV<any>(files.get("Profile.csv")!)
      if (profiles.length > 0) {
        const profile = profiles[0]
        data.name = profile["First Name"] && profile["Last Name"] 
          ? `${profile["First Name"]} ${profile["Last Name"]}`.trim()
          : profile["Full Name"] || ""
        data.headline = profile["Headline"] || undefined
        data.summary = profile["Summary"] || profile["About"] || undefined
        data.location = profile["Location"] || profile["Country"] || undefined
        data.email = profile["Email Address"] || profile["Email"] || undefined
        data.linkedin = profile["LinkedIn URL"] || profile["Profile URL"] || undefined
      }
    } catch (error) {
      console.warn("Failed to parse Profile.csv:", error)
    }
  }

  // Parse Positions.csv for experience
  if (files.has("Positions.csv")) {
    try {
      const positions = parseCSV<any>(files.get("Positions.csv")!)
      data.experience = positions
        .filter(pos => pos["Company Name"] || pos["Title"])
        .map(pos => ({
          title: pos["Title"] || "",
          company: pos["Company Name"] || "",
          startDate: pos["Started On"] || pos["Start Date"] || "",
          endDate: pos["Finished On"] || pos["End Date"] || undefined,
          description: pos["Description"] || undefined,
          location: pos["Location"] || undefined,
        }))
    } catch (error) {
      console.warn("Failed to parse Positions.csv:", error)
    }
  }

  // Parse Education.csv
  if (files.has("Education.csv")) {
    try {
      const education = parseCSV<any>(files.get("Education.csv")!)
      data.education = education
        .filter(edu => edu["School Name"] || edu["School"])
        .map(edu => ({
          school: edu["School Name"] || edu["School"] || "",
          degree: edu["Degree Name"] || edu["Degree"] || undefined,
          field: edu["Field Of Study"] || edu["Field"] || undefined,
          startDate: edu["Start Date"] || edu["Started On"] || undefined,
          endDate: edu["End Date"] || edu["Finished On"] || undefined,
        }))
    } catch (error) {
      console.warn("Failed to parse Education.csv:", error)
    }
  }

  // Parse Skills.csv
  if (files.has("Skills.csv")) {
    try {
      const skills = parseCSV<any>(files.get("Skills.csv")!)
      data.skills = skills
        .filter(skill => skill["Name"])
        .map(skill => skill["Name"])
    } catch (error) {
      console.warn("Failed to parse Skills.csv:", error)
    }
  }

  // Parse Projects.csv
  if (files.has("Projects.csv")) {
    try {
      const projects = parseCSV<any>(files.get("Projects.csv")!)
      data.projects = projects
        .filter(proj => proj["Title"] || proj["Name"])
        .map(proj => ({
          title: proj["Title"] || proj["Name"] || "",
          description: proj["Description"] || undefined,
          url: proj["URL"] || proj["Link"] || undefined,
        }))
    } catch (error) {
      console.warn("Failed to parse Projects.csv:", error)
    }
  }

  // Parse Certifications.csv
  if (files.has("Certifications.csv")) {
    try {
      const certifications = parseCSV<any>(files.get("Certifications.csv")!)
      data.certifications = certifications
        .filter(cert => cert["Name"] || cert["Title"])
        .map(cert => ({
          name: cert["Name"] || cert["Title"] || "",
          issuer: cert["Authority"] || cert["Issuing Organization"] || undefined,
          date: cert["Start Date"] || cert["Issue Date"] || undefined,
        }))
    } catch (error) {
      console.warn("Failed to parse Certifications.csv:", error)
    }
  }

  // Parse Recommendations Received.csv
  if (files.has("Recommendations Received.csv")) {
    try {
      const recommendations = parseCSV<any>(files.get("Recommendations Received.csv")!)
      data.recommendations = recommendations
        .filter(rec => rec["Recommendation"] || rec["Text"])
        .map(rec => rec["Recommendation"] || rec["Text"] || "")
    } catch (error) {
      console.warn("Failed to parse Recommendations Received.csv:", error)
    }
  }

  return data
}
