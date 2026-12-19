import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const endpoint =
      PORTFOLIO_CONFIG.formspreeEndpoint || 'http://localhost:8000/api/contact';

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, email, subject, message }),
      });

      if (response.ok) {
        setStatus('success');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        const data = await response.json().catch(() => null);
        setErrorMessage(
          data?.error || 'Unable to send message right now. Please try email directly.'
        );
        setStatus('error');
      }
    } catch {
      setErrorMessage('Network error while sending message. Please try email directly.');
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-24 lg:py-32 bg-[#F4F1E8] text-[#30352F]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              Contact
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32] mb-6">
            Have an Idea? Let&apos;s Build Something.
          </h2>
          <p className="text-base sm:text-lg text-[#777B70] max-w-2xl leading-relaxed mb-14">
            I&apos;m always interested in connecting with professionals, exploring new
            opportunities, collaborating on technical projects, and learning from the
            technology community.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealOnScroll className="lg:col-span-5 space-y-4">
            <a
              href={`mailto:${PORTFOLIO_CONFIG.email}`}
              className="glass-card flex items-center gap-4 p-5 rounded-xl hover:border-[#C5A46D]/60 transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                <Mail className="w-5 h-5 text-[#343D32]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#777B70]">
                  Email
                </p>
                <p className="text-sm sm:text-base font-medium text-[#343D32] group-hover:text-[#C5A46D] transition-colors break-all">
                  {PORTFOLIO_CONFIG.email}
                </p>
              </div>
            </a>

            <a
              href={`tel:${PORTFOLIO_CONFIG.phone.replace(/\s+/g, '')}`}
              className="glass-card flex items-center gap-4 p-5 rounded-xl hover:border-[#C5A46D]/60 transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                <Phone className="w-5 h-5 text-[#343D32]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#777B70]">
                  Phone
                </p>
                <p className="text-sm sm:text-base font-medium text-[#343D32] group-hover:text-[#C5A46D] transition-colors">
                  {PORTFOLIO_CONFIG.phone}
                </p>
              </div>
            </a>

            <a
              href={PORTFOLIO_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card flex items-center gap-4 p-5 rounded-xl hover:border-[#C5A46D]/60 transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                <Linkedin className="w-5 h-5 text-[#343D32]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#777B70]">
                  LinkedIn
                </p>
                <p className="text-sm sm:text-base font-medium text-[#343D32] group-hover:text-[#C5A46D] transition-colors">
                  Connect on LinkedIn
                </p>
              </div>
            </a>

            <a
              href={PORTFOLIO_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card flex items-center gap-4 p-5 rounded-xl hover:border-[#C5A46D]/60 transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                <Github className="w-5 h-5 text-[#343D32]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#777B70]">
                  GitHub
                </p>
                <p className="text-sm sm:text-base font-medium text-[#343D32] group-hover:text-[#C5A46D] transition-colors">
                  Explore Repositories
                </p>
              </div>
            </a>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-7" delayMs={100}>
            <form
              onSubmit={handleSubmit}
              className="glass-card p-7 sm:p-9 rounded-2xl space-y-5 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-wider text-[#777B70] mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-lg bg-[#F4F1E8] border border-[#343D32]/15 text-[#30352F] placeholder:text-[#777B70]/60 focus:outline-none focus:border-[#C5A46D] transition-colors text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#777B70] mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-lg bg-[#F4F1E8] border border-[#343D32]/15 text-[#30352F] placeholder:text-[#777B70]/60 focus:outline-none focus:border-[#C5A46D] transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-xs uppercase tracking-wider text-[#777B70] mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Collaboration, internship, or inquiry"
                  className="w-full px-4 py-3 rounded-lg bg-[#F4F1E8] border border-[#343D32]/15 text-[#30352F] placeholder:text-[#777B70]/60 focus:outline-none focus:border-[#C5A46D] transition-colors text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-wider text-[#777B70] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full px-4 py-3 rounded-lg bg-[#F4F1E8] border border-[#343D32]/15 text-[#30352F] placeholder:text-[#777B70]/60 focus:outline-none focus:border-[#C5A46D] transition-colors text-sm resize-y"
                />
              </div>

              {status === 'unconfigured' && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-[#C5A46D]/15 border border-[#C5A46D]/50 text-sm text-[#30352F]">
                  <AlertCircle className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#343D32]">
                      Form backend not configured yet
                    </p>
                    <p className="text-[#777B70] mt-1">
                      Add your Formspree endpoint in{' '}
                      <code className="font-mono text-xs text-[#343D32]">
                        src/data/portfolioData.ts
                      </code>{' '}
                      to enable direct submissions, or reach out via{' '}
                      <a
                        href={`mailto:${PORTFOLIO_CONFIG.email}`}
                        className="text-[#343D32] underline decoration-[#C5A46D]"
                      >
                        email
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-[#343D32] text-sm text-[#F4F1E8]">
                  <CheckCircle2 className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>Thank you! Your message has been sent successfully.</span>
                </div>
              )}

              {status === 'error' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-red-900/10 border border-red-800/30 text-sm text-red-900">
                  <AlertCircle className="w-5 h-5 text-red-700 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md bg-[#343D32] text-[#F4F1E8] border border-[#343D32] font-semibold text-sm hover:border-[#C5A46D] hover:text-[#C5A46D] disabled:opacity-60 transition-all duration-200 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {status === 'submitting' ? 'Sending...' : 'Send Message'}
                </span>
              </button>
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
