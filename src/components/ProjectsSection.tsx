import { ExternalLink, FolderGit2, Github } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function ProjectsSection() {
  return (
    <section id="projects" className="py-24 lg:py-32 bg-[#071D16] text-[#D6F7E8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#5EBE97]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#5EBE97] font-medium">
              Projects
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#D6F7E8] mb-14">
            Things I&apos;ve Built &amp; Explored
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {PROJECTS.map((project, idx) => (
            <RevealOnScroll key={project.id} delayMs={idx * 90}>
              <article className="glass-card group h-full flex flex-col rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-[#5EBE97]/60 transition-all duration-300">
                <div className="relative h-48 bg-[#071D16] border-b border-[#174D38] p-6 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#5EBE97]">
                      PROJECT {project.number}
                    </span>
                    <FolderGit2 className="w-5 h-5 text-[#5EBE97]/75 group-hover:text-[#D6F7E8] group-hover:scale-110 transition-all" />
                  </div>
                  <p className="font-mono text-xs text-[#D6F7E8]/75">
                    {project.imagePlaceholderLabel}
                  </p>
                </div>

                <div className="p-7 flex-1 flex flex-col">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5EBE97] font-semibold">
                    {project.category}
                  </span>
                  <h3 className="font-heading text-xl font-bold text-[#D6F7E8] mt-2 mb-3">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#D6F7E8]/75 leading-relaxed mb-6 flex-1">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-[#071D16] border border-[#174D38] font-mono text-[11px] text-[#D6F7E8]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#174D38] flex items-center gap-4 text-sm font-medium">
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#5EBE97] hover:text-[#D6F7E8] transition-colors"
                      >
                        <Github className="w-4 h-4" />
                        <span>Repository</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#D6F7E8]/55 font-mono text-xs">
                        <Github className="w-4 h-4" />
                        <span>Repo link editable</span>
                      </span>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#5EBE97] hover:text-[#D6F7E8] transition-colors"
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
