import { ExternalLink, FolderGit2, Github } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function ProjectsSection() {
  return (
    <section id="projects" className="py-24 lg:py-32 bg-[#EAE8DD] text-[#30352F]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              Projects
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32] mb-14">
            Things I&apos;ve Built &amp; Explored
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {PROJECTS.map((project, idx) => (
            <RevealOnScroll key={project.id} delayMs={idx * 90}>
              <article className="glass-card group h-full flex flex-col rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C5A46D]/60 transition-all duration-300">
                <div className="relative h-48 bg-[#263328] p-6 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#C5A46D]">
                      PROJECT {project.number}
                    </span>
                    <FolderGit2 className="w-5 h-5 text-[#C5A46D]/80 group-hover:scale-110 transition-transform" />
                  </div>
                  <p className="font-mono text-xs text-[#A3A98B]">
                    {project.imagePlaceholderLabel}
                  </p>
                </div>

                <div className="p-7 flex-1 flex flex-col">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5A46D] font-semibold">
                    {project.category}
                  </span>
                  <h3 className="font-heading text-xl font-bold text-[#343D32] mt-2 mb-3">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#777B70] leading-relaxed mb-6 flex-1">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-[#F4F1E8] border border-[#343D32]/12 font-mono text-[11px] text-[#343D32]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#343D32]/10 flex items-center gap-4 text-sm font-medium">
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#343D32] hover:text-[#C5A46D] transition-colors"
                      >
                        <Github className="w-4 h-4" />
                        <span>Repository</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#777B70] font-mono text-xs">
                        <Github className="w-4 h-4" />
                        <span>Repo link editable</span>
                      </span>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#343D32] hover:text-[#C5A46D] transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Live Demo</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
