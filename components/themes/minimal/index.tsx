import type { PortfolioData } from "@/lib/parser/schema"

export interface ThemeProps {
  data: PortfolioData
  photoUrl: string | null
  githubData: unknown | null
}

export function ThemeMinimal({ data, photoUrl }: ThemeProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-stone-100 text-stone-900">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-20">
        {/* Header */}
        <header className="text-center mb-20">
          {photoUrl && (
            <div className="mb-10 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-200 to-orange-300 rounded-full blur-2xl opacity-50"></div>
              <img
                src={photoUrl}
                alt={data.name}
                className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full mx-auto object-cover border-4 border-white shadow-2xl"
              />
            </div>
          )}
          <h1 
            className="text-5xl sm:text-6xl font-serif mb-6 tracking-tight leading-tight"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            {data.name}
          </h1>
          {data.headline && (
            <p className="text-xl sm:text-2xl text-amber-700 font-medium mb-6 max-w-2xl mx-auto">
              {data.headline}
            </p>
          )}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-stone-600">
            {data.location && (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-6.829-6.829a1.998 1.998 0 010-2.827l6.829-6.829a1.998 1.998 0 012.827 0l6.829 6.829a1.998 1.998 0 010 2.827z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {data.location}
              </span>
            )}
            {(data.email || data.linkedin || data.github) && (
              <div className="h-4 w-px bg-stone-300"></div>
            )}
            <div className="flex items-center gap-4">
              {data.email && (
                <a href={`mailto:${data.email}`} className="text-stone-600 hover:text-amber-700 transition-colors">
                  {data.email}
                </a>
              )}
              {data.linkedin && (
                <a href={data.linkedin} className="text-stone-600 hover:text-amber-700 transition-colors">
                  LinkedIn
                </a>
              )}
              {data.github && (
                <a href={data.github} className="text-stone-600 hover:text-amber-700 transition-colors">
                  GitHub
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Summary */}
        {data.summary && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-8 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              About
            </h2>
            <div className="prose prose-lg max-w-none">
              <div className="text-lg sm:text-xl text-stone-700 leading-relaxed font-light bg-white/50 backdrop-blur-sm rounded-2xl p-8 border border-stone-200">
                {data.summary.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-12 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Experience
            </h2>
            <div className="space-y-12">
              {data.experience.map((exp, index) => (
                <div key={index} className="relative">
                  <div className="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-amber-400 to-orange-400 rounded-full"></div>
                  <div className="ml-8">
                    <div className="bg-white rounded-2xl p-8 shadow-lg border border-stone-200 hover:shadow-xl transition-shadow">
                      <div className="mb-4">
                        <h3 className="text-2xl font-bold text-stone-900 mb-2">{exp.title}</h3>
                        <p className="text-xl text-amber-700 font-medium">{exp.company}</p>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-stone-600 mb-6">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-8 4h16M3 7h18" />
                          </svg>
                          <span className="font-medium">
                            {exp.startDate} {exp.endDate && `- ${exp.endDate}`}
                          </span>
                        </div>
                        {exp.location && (
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-6.829-6.829a1.998 1.998 0 010-2.827l6.829-6.829a1.998 1.998 0 012.827 0l6.829 6.829a1.998 1.998 0 010 2.827z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{exp.location}</span>
                          </div>
                        )}
                      </div>
                      {exp.description && (
                        <div className="text-stone-700 leading-relaxed">
                          {exp.description.split('\n').map((paragraph, pIndex) => (
                            <p key={pIndex} className="mb-3 last:mb-0">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-12 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Skills
            </h2>
            <div className="flex flex-wrap gap-3">
              {data.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-6 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-full text-stone-800 font-medium hover:from-amber-100 hover:to-orange-100 hover:border-amber-300 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-12 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Education
            </h2>
            <div className="space-y-8">
              {data.education.map((edu, index) => (
                <div key={index} className="bg-white rounded-2xl p-8 shadow-lg border border-stone-200">
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-stone-900 mb-2">{edu.school}</h3>
                    {(edu.degree || edu.field) && (
                      <p className="text-xl text-amber-700 font-medium">
                        {edu.degree} {edu.field && `• ${edu.field}`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-stone-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332-.477 4.5-1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332-.477-4.5-1.253" />
                    </svg>
                    <span className="font-medium">
                      {edu.startDate} {edu.endDate && `- ${edu.endDate}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-12 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Projects
            </h2>
            <div className="grid sm:grid-cols-2 gap-8">
              {data.projects.map((project, index) => (
                <div key={index} className="bg-white rounded-2xl p-8 shadow-lg border border-stone-200 hover:shadow-xl transition-shadow">
                  <h3 className="text-2xl font-bold text-stone-900 mb-4">{project.title}</h3>
                  {project.description && (
                    <div className="text-stone-700 leading-relaxed mb-6">
                      {project.description.split('\n').map((paragraph, pIndex) => (
                        <p key={pIndex} className="mb-3 last:mb-0">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  )}
                  {project.url && (
                    <a
                      href={project.url}
                      className="inline-flex items-center text-amber-700 hover:text-amber-800 font-medium transition-colors"
                    >
                      View Project
                      <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <section className="mb-20">
            <h2 
              className="text-3xl sm:text-4xl font-serif mb-12 text-stone-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Certifications
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {data.certifications.map((cert, index) => (
                <div key={index} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200">
                  <h3 className="text-lg font-bold text-stone-900 mb-2">{cert.name}</h3>
                  {cert.issuer && <p className="text-amber-700 font-medium mb-1">{cert.issuer}</p>}
                  {cert.date && <p className="text-stone-600 text-sm">{cert.date}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
