import type { PortfolioData } from "@/lib/parser/schema"

export interface ThemeProps {
  data: PortfolioData
  photoUrl: string | null
  githubData: unknown | null
}

export function ThemeFounder({ data, photoUrl }: ThemeProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-purple-500/10"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.1)_0%,transparent_70%)]"></div>
        </div>
        
        <div className="relative z-10 text-center px-6 max-w-6xl mx-auto">
          {photoUrl && (
            <div className="mb-12 relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-amber-300 to-orange-400 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-500"></div>
              <img
                src={photoUrl}
                alt={data.name}
                className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full mx-auto object-cover border-4 border-amber-400/30 shadow-2xl"
              />
            </div>
          )}
          <h1 
            className="font-bold mb-8 tracking-tight"
            style={{
              fontSize: 'clamp(3.5rem, 8vw, 8rem)',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 900,
              lineHeight: 0.85,
              letterSpacing: '-0.02em',
            }}
          >
            <span className="bg-gradient-to-br from-amber-200 via-amber-300 to-orange-400 bg-clip-text text-transparent">
              {data.name}
            </span>
          </h1>
          {data.headline && (
            <p 
              className="text-2xl sm:text-3xl mb-10 font-light max-w-3xl mx-auto leading-relaxed"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="text-amber-300/90">
                {data.headline}
              </span>
            </p>
          )}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
            {data.email && (
              <a
                href={`mailto:${data.email}`}
                className="group relative inline-flex items-center px-8 py-4 border-2 border-amber-400/30 text-amber-300 hover:border-amber-400 hover:text-white transition-all duration-500 font-medium tracking-wide"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                <span className="relative">Get in Touch</span>
              </a>
            )}
            {(data.linkedin || data.github) && (
              <div className="flex gap-6">
                {data.linkedin && (
                  <a 
                    href={data.linkedin} 
                    className="text-amber-300/70 hover:text-amber-300 transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {data.github && (
                  <a 
                    href={data.github} 
                    className="text-amber-300/70 hover:text-amber-300 transition-colors"
                  >
                    GitHub
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Summary Section */}
      {data.summary && (
        <section className="py-24 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-800/50 to-transparent"></div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 
              className="text-4xl sm:text-5xl font-bold mb-12 text-center"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                About
              </span>
            </h2>
            <div className="text-xl leading-relaxed text-gray-300 text-center max-w-3xl mx-auto">
              <div className="bg-slate-800/30 backdrop-blur-sm rounded-3xl p-12 border border-slate-700/50">
                {data.summary.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-6 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Experience Section */}
      {data.experience.length > 0 && (
        <section className="py-24 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800/30 to-transparent"></div>
          <div className="relative z-10 max-w-6xl mx-auto">
            <h2 
              className="text-4xl sm:text-5xl font-bold mb-16 text-center"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                Experience
              </span>
            </h2>
            <div className="space-y-8">
              {data.experience.map((exp, index) => (
                <div key={index} className="group relative">
                  <div className="bg-slate-800/20 backdrop-blur-sm rounded-3xl p-10 border border-slate-700/50 hover:border-amber-400/20 transition-all duration-500">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-6">
                      <div className="mb-6 lg:mb-0">
                        <h3 className="text-3xl font-bold mb-3 text-white">{exp.title}</h3>
                        <p className="text-xl text-amber-300 font-medium">{exp.company}</p>
                      </div>
                      <div className="text-right lg:text-left">
                        <p className="text-gray-400 font-medium mb-2">
                          {exp.startDate} {exp.endDate && `- ${exp.endDate}`}
                        </p>
                        {exp.location && (
                          <p className="text-gray-500">{exp.location}</p>
                        )}
                      </div>
                    </div>
                    {exp.description && (
                      <div className="text-lg text-gray-300 leading-relaxed">
                        {exp.description.split('\n').map((paragraph, pIndex) => (
                          <p key={pIndex} className="mb-4 last:mb-0">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Skills Section */}
      {data.skills.length > 0 && (
        <section className="py-24 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-800/30 to-transparent"></div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 
              className="text-4xl sm:text-5xl font-bold mb-16 text-center"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                Skills
              </span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {data.skills.map((skill, index) => (
                <div
                  key={index}
                  className="group relative bg-slate-800/20 backdrop-blur-sm rounded-2xl p-8 text-center border border-slate-700/50 hover:border-amber-400/30 transition-all duration-500"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative">
                    <div className="text-lg font-semibold text-white mb-2">{skill}</div>
                    <div className="w-16 h-1 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full mx-auto"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Projects Section */}
      {data.projects.length > 0 && (
        <section className="py-24 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800/30 to-transparent"></div>
          <div className="relative z-10 max-w-6xl mx-auto">
            <h2 
              className="text-4xl sm:text-5xl font-bold mb-16 text-center"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                Projects
              </span>
            </h2>
            <div className="grid lg:grid-cols-2 gap-8">
              {data.projects.map((project, index) => (
                <div key={index} className="group relative bg-slate-800/20 backdrop-blur-sm rounded-3xl p-10 border border-slate-700/50 hover:border-amber-400/30 transition-all duration-500">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative">
                    <h3 className="text-3xl font-bold mb-4 text-white">{project.title}</h3>
                    {project.description && (
                      <div className="text-lg text-gray-300 mb-6 leading-relaxed">
                        {project.description.split('\n').map((paragraph, pIndex) => (
                          <p key={pIndex} className="mb-4 last:mb-0">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}
                    {project.url && (
                      <a
                        href={project.url}
                        className="inline-flex items-center text-amber-300 hover:text-white transition-colors font-semibold group"
                      >
                        <span className="mr-2">View Project</span>
                        <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Education Section */}
      {data.education.length > 0 && (
        <section className="py-24 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-800/30 to-transparent"></div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 
              className="text-4xl sm:text-5xl font-bold mb-16 text-center"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                Education
              </span>
            </h2>
            <div className="space-y-8">
              {data.education.map((edu, index) => (
                <div key={index} className="group relative">
                  <div className="flex items-start gap-8">
                    <div className="relative">
                      <div className="w-1 h-full bg-gradient-to-b from-amber-400 to-orange-400 rounded-full"></div>
                      <div className="absolute -left-2 top-4 w-5 h-5 bg-amber-400 rounded-full border-4 border-slate-900"></div>
                    </div>
                    <div className="bg-slate-800/20 backdrop-blur-sm rounded-3xl p-10 border border-slate-700/50 hover:border-amber-400/30 transition-all duration-500 flex-1">
                      <h3 className="text-3xl font-bold mb-3 text-white">{edu.school}</h3>
                      {(edu.degree || edu.field) && (
                        <p className="text-xl text-amber-300 font-medium mb-3">
                          {edu.degree} {edu.field && `• ${edu.field}`}
                        </p>
                      )}
                      <p className="text-gray-400">
                        {edu.startDate} {edu.endDate && `- ${edu.endDate}`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-800/50 to-slate-900"></div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 
            className="text-4xl sm:text-5xl font-bold mb-12"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
          >
            <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
              Let's Connect
            </span>
          </h2>
          <div className="bg-slate-800/20 backdrop-blur-sm rounded-3xl p-12 border border-slate-700/50">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-8 text-lg">
              {data.email && (
                <a href={`mailto:${data.email}`} className="group text-white hover:text-amber-300 transition-colors font-medium">
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {data.email}
                  </span>
                </a>
              )}
              {data.linkedin && (
                <a href={data.linkedin} className="group text-white hover:text-amber-300 transition-colors font-medium">
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9" />
                    </svg>
                    LinkedIn
                  </span>
                </a>
              )}
              {data.github && (
                <a href={data.github} className="group text-white hover:text-amber-300 transition-colors font-medium">
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    GitHub
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
