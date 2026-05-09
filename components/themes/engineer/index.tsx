import type { PortfolioData } from "@/lib/parser/schema"

export interface ThemeProps {
  data: PortfolioData
  photoUrl: string | null
  githubData: unknown | null
}

export function ThemeEngineer({ data, photoUrl, githubData }: ThemeProps) {
  return (
    <div className="min-h-screen bg-[#0a0e1a] text-[#e1e7ef] flex">
      {/* Sticky Navigation */}
      <nav className="w-80 p-6 border-r border-[#1e293b] sticky top-0 h-screen overflow-y-auto bg-gradient-to-b from-[#0a0e1a] to-[#0f172a]">
        {photoUrl && (
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full blur-xl opacity-20"></div>
            <img
              src={photoUrl}
              alt={data.name}
              className="relative w-24 h-24 rounded-full mx-auto object-cover border-2 border-cyan-400/50"
            />
          </div>
        )}
        
        <h1 
          className="text-xl font-bold text-center mb-2 text-cyan-400"
          style={{ fontFamily: 'JetBrains Mono, monospace' }}
        >
          {data.name}
        </h1>
        
        {data.headline && (
          <p className="text-sm text-[#94a3b8] text-center mb-6 font-light" 
             style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {data.headline}
          </p>
        )}

        {/* Navigation Links */}
        <div className="space-y-3 mb-8" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
          <a href="#about" className="block text-sm hover:text-cyan-400 transition-colors text-[#64748b] hover:text-cyan-400">
            <span className="text-cyan-400">$</span> about
          </a>
          <a href="#experience" className="block text-sm hover:text-cyan-400 transition-colors text-[#64748b] hover:text-cyan-400">
            <span className="text-cyan-400">$</span> experience
          </a>
          <a href="#skills" className="block text-sm hover:text-cyan-400 transition-colors text-[#64748b] hover:text-cyan-400">
            <span className="text-cyan-400">$</span> skills
          </a>
          <a href="#projects" className="block text-sm hover:text-cyan-400 transition-colors text-[#64748b] hover:text-cyan-400">
            <span className="text-cyan-400">$</span> projects
          </a>
          <a href="#education" className="block text-sm hover:text-cyan-400 transition-colors text-[#64748b] hover:text-cyan-400">
            <span className="text-cyan-400">$</span> education
          </a>
        </div>

        {/* GitHub Stats */}
        {githubData && typeof githubData === 'object' && githubData && 'followers' in githubData && (
          <div className="bg-[#1e293b]/50 backdrop-blur-sm rounded-lg p-4 border border-[#334155]" 
               style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            <div className="text-cyan-400 mb-3 text-xs font-semibold">$ github_stats</div>
            <div className="space-y-2 text-[#94a3b8] text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748b]">followers:</span>
                <span className="text-green-400">{(githubData as any).followers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">repos:</span>
                <span className="text-green-400">{(githubData as any).publicRepos}</span>
              </div>
            </div>
          </div>
        )}

        {/* Contact */}
        {(data.email || data.linkedin || data.github) && (
          <div className="bg-[#1e293b]/50 backdrop-blur-sm rounded-lg p-4 border border-[#334155]" 
               style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            <div className="text-cyan-400 mb-3 text-xs font-semibold">$ connect</div>
            <div className="space-y-2 text-xs">
              {data.email && (
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b]">email:</span>
                  <a href={`mailto:${data.email}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                    {data.email}
                  </a>
                </div>
              )}
              {data.linkedin && (
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b]">linkedin:</span>
                  <a href={data.linkedin} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                    profile
                  </a>
                </div>
              )}
              {data.github && (
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b]">github:</span>
                  <a href={data.github} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                    {(githubData as any)?.login || 'profile'}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto bg-gradient-to-b from-[#0a0e1a] to-[#0f172a]">
        <div className="max-w-5xl mx-auto">
          {/* About */}
          <section id="about" className="mb-20">
            <h2 
              className="text-3xl font-bold mb-8 text-cyan-400"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              <span className="text-cyan-400">$</span> about
            </h2>
            {data.summary && (
              <div className="bg-[#1e293b]/30 backdrop-blur-sm rounded-xl p-8 border border-[#334155]">
                <div className="text-[#e1e7ef] leading-relaxed" 
                     style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.95rem' }}>
                  {data.summary.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Experience */}
          {data.experience.length > 0 && (
            <section id="experience" className="mb-20">
              <h2 
                className="text-3xl font-bold mb-8 text-cyan-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                <span className="text-cyan-400">$</span> experience
              </h2>
              <div className="space-y-6">
                {data.experience.map((exp, index) => (
                  <div key={index} className="bg-[#1e293b]/30 backdrop-blur-sm rounded-xl p-8 border border-[#334155] hover:border-cyan-400/30 transition-all duration-300">
                    <div className="mb-4" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
                      <div className="text-cyan-400 font-bold text-lg mb-2">{exp.title}</div>
                      <div className="text-blue-400 font-medium mb-2">{exp.company}</div>
                      <div className="text-[#64748b] mb-1">
                        {exp.startDate} {exp.endDate && `- ${exp.endDate}`}
                      </div>
                      {exp.location && (
                        <div className="text-[#64748b]">{exp.location}</div>
                      )}
                    </div>
                    {exp.description && (
                      <div className="text-[#e1e7ef] leading-relaxed" 
                           style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>
                        {exp.description.split('\n').map((paragraph, pIndex) => (
                          <p key={pIndex} className="mb-3 last:mb-0">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skills */}
          {data.skills.length > 0 && (
            <section id="skills" className="mb-20">
              <h2 
                className="text-3xl font-bold mb-8 text-cyan-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                <span className="text-cyan-400">$</span> skills
              </h2>
              <div className="bg-[#1e293b]/30 backdrop-blur-sm rounded-xl p-8 border border-[#334155]">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" 
                     style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>
                  {data.skills.map((skill, index) => (
                    <div key={index} className="flex items-center gap-2 text-green-400">
                      <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                      {skill}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
            <section id="projects" className="mb-20">
              <h2 
                className="text-3xl font-bold mb-8 text-cyan-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                <span className="text-cyan-400">$</span> projects
              </h2>
              <div className="space-y-6">
                {data.projects.map((project, index) => (
                  <div key={index} className="bg-[#1e293b]/30 backdrop-blur-sm rounded-xl p-8 border border-[#334155] hover:border-cyan-400/30 transition-all duration-300">
                    <div className="mb-4" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
                      <div className="text-cyan-400 font-bold text-lg mb-2">{project.title}</div>
                    </div>
                    {project.description && (
                      <div className="text-[#e1e7ef] leading-relaxed mb-4" 
                           style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>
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
                        className="inline-flex items-center text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
                        style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}
                      >
                        <span className="text-cyan-400">$</span> view_project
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

          {/* Education */}
          {data.education.length > 0 && (
            <section id="education" className="mb-20">
              <h2 
                className="text-3xl font-bold mb-8 text-cyan-400"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                <span className="text-cyan-400">$</span> education
              </h2>
              <div className="space-y-6">
                {data.education.map((edu, index) => (
                  <div key={index} className="bg-[#1e293b]/30 backdrop-blur-sm rounded-xl p-8 border border-[#334155] hover:border-cyan-400/30 transition-all duration-300">
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
                      <div className="text-cyan-400 font-bold text-lg mb-2">{edu.school}</div>
                      {(edu.degree || edu.field) && (
                        <div className="text-blue-400 mb-2">
                          {edu.degree} {edu.field && `• ${edu.field}`}
                        </div>
                      )}
                      <div className="text-[#64748b]">
                        {edu.startDate} {edu.endDate && `- ${edu.endDate}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
