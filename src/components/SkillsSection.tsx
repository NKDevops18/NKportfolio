import { Cloud, Code2, Cpu, GitBranch } from 'lucide-react';
import { SKILL_CATEGORIES, type SkillCategory } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

function getCategoryIcon(icon: SkillCategory['icon']) {
  switch (icon) {
    case 'code':
      return <Code2 className="w-5 h-5 text-[#343D32]" />;
    case 'cloud':
      return <Cloud className="w-5 h-5 text-[#343D32]" />;
    case 'workflow':
      return <GitBranch className="w-5 h-5 text-[#343D32]" />;
    case 'cpu':
      return <Cpu className="w-5 h-5 text-[#343D32]" />;
  }
}

export function SkillsSection() {
  return (
    <section id="skills" className="py-24 lg:py-32 bg-[#F4F1E8] text-[#30352F]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              Technical Skills
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32]">
              Tools I Explore &amp; Technologies I Learn
            </h2>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-2 text-[#343D32]">
                <span className="w-2 h-2 rounded-full bg-[#343D32]" />
                Practical Experience
              </span>
              <span className="inline-flex items-center gap-2 text-[#777B70]">
                <span className="w-2 h-2 rounded-full border border-[#777B70]" />
                Currently Learning
              </span>
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {SKILL_CATEGORIES.map((category, idx) => (
            <RevealOnScroll key={category.title} delayMs={idx * 80}>
              <div className="glass-card h-full p-7 rounded-xl hover:border-[#C5A46D]/60 transition-colors shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                    {getCategoryIcon(category.icon)}
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-[#343D32]">
                    {category.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {category.skills.map((skill) => {
                    const isLearning = skill.level === 'Learning';
                    return (
                      <div
                        key={skill.name}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm border transition-colors ${
                          isLearning
                            ? 'bg-[#F4F1E8]/70 border-[#343D32]/10 text-[#777B70]'
                            : 'bg-[#EAE8DD] border-[#343D32]/20 text-[#343D32] font-medium'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isLearning
                              ? 'border border-[#777B70]'
                              : 'bg-[#C5A46D]'
                          }`}
                        />
                        <span>{skill.name}</span>
                        {isLearning && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#C5A46D] ml-1">
                            Learning
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
