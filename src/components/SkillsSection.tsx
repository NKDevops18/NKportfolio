import { Cloud, Code2, Cpu, GitBranch } from 'lucide-react';
import { SKILL_CATEGORIES, type SkillCategory } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

function getCategoryIcon(icon: SkillCategory['icon']) {
  switch (icon) {
    case 'code':
      return <Code2 className="w-5 h-5 text-[#FFFFFF]" />;
    case 'cloud':
      return <Cloud className="w-5 h-5 text-[#FFFFFF]" />;
    case 'workflow':
      return <GitBranch className="w-5 h-5 text-[#FFFFFF]" />;
    case 'cpu':
      return <Cpu className="w-5 h-5 text-[#FFFFFF]" />;
  }
}

export function SkillsSection() {
  return (
    <section id="skills" className="py-24 lg:py-32 bg-[#0B0B0B] text-[#D9D9D9]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#6B6B6B]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#D9D9D9] font-medium">
              Technical Skills
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFFFFF]">
              Tools I Explore &amp; Technologies I Learn
            </h2>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-2 text-[#FFFFFF]">
                <span className="w-2 h-2 rounded-full bg-[#FFFFFF]" />
                Practical Experience
              </span>
              <span className="inline-flex items-center gap-2 text-[#D9D9D9]/70">
                <span className="w-2 h-2 rounded-full border border-[#6B6B6B]" />
                Currently Learning
              </span>
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {SKILL_CATEGORIES.map((category, idx) => (
            <RevealOnScroll key={category.title} delayMs={idx * 80}>
              <div className="glass-card h-full p-7 rounded-xl hover:border-[#6B6B6B] transition-colors shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-[#0B0B0B] border border-[#333333] flex items-center justify-center">
                    {getCategoryIcon(category.icon)}
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-[#FFFFFF]">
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
                            ? 'bg-[#0B0B0B]/70 border-[#333333] text-[#D9D9D9]/75'
                            : 'bg-[#0B0B0B] border-[#6B6B6B] text-[#FFFFFF] font-medium'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isLearning
                              ? 'border border-[#6B6B6B]'
                              : 'bg-[#FFFFFF]'
                          }`}
                        />
                        <span>{skill.name}</span>
                        {isLearning && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6B6B] ml-1">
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
