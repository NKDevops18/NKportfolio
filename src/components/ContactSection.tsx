import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Github, Linkedin, Mail, Send } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

function WhatsAppIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.2c.2-.3.5-.3.7-.3h.4c.1 0 .3 0 .4.3l.6 1.4c.1.2 0 .4-.1.5l-.4.4c-.1.1-.2.3-.1.5.4.7 1 1.3 1.7 1.7.2.1.4 0 .5-.1l.4-.4c.1-.1.3-.2.5-.1l1.4.6c.3.1.3.3.3.4v.4c0 .2 0 .5-.3.7-.4.3-1 .4-1.5.3-.9-.2-2-.8-2.9-1.7s-1.5-2-1.7-2.9c-.1-.5 0-1.1.3-1.5z" />
    </svg>
  );
}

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
    <section id="contact" className="py-24 lg:py-32 bg-[#0E3B2E] text-[#D6F7E8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#5EBE97]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#5EBE97] font-medium">
              Contact
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#D6F7E8] mb-6">
            Have an Idea? Let&apos;s Build Something.
          </h2>
          <p className="text-base sm:text-lg text-[#D6F7E8]/80 max-w-2xl leading-relaxed mb-14">
            I&apos;m always interested in connecting with professionals, exploring new
            opportunities, collaborating on technical projects, and learning from the
            technology community.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealOnScroll className="lg:col-span-5 grid grid-cols-2 gap-4 content-start">
            <div className="glass-card bg-[#071D16] flex flex-col items-center justify-center gap-3 p-7 rounded-xl hover:border-[#5EBE97]/60 transition-colors">
              <a
                href={`mailto:${PORTFOLIO_CONFIG.email}`}
                aria-label="Send email"
                title="Email"
                className="w-14 h-14 rounded-xl bg-[#0E3B2E] border border-[#174D38] flex items-center justify-center text-[#5EBE97] hover:bg-[#2E7D5B] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:scale-105 transition-all duration-200"
              >
                <Mail className="w-6 h-6" />
              </a>
              <p className="font-mono text-xs uppercase tracking-wider text-[#D6F7E8]">
                Email
              </p>
            </div>

            <div className="glass-card bg-[#071D16] flex flex-col items-center justify-center gap-3 p-7 rounded-xl hover:border-[#5EBE97]/60 transition-colors">
              <a
                href={`https://wa.me/${PORTFOLIO_CONFIG.phone.replace(/\D+/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                title="WhatsApp"
                className="w-14 h-14 rounded-xl bg-[#0E3B2E] border border-[#174D38] flex items-center justify-center text-[#5EBE97] hover:bg-[#2E7D5B] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:scale-105 transition-all duration-200"
              >
                <WhatsAppIcon className="w-6 h-6" />
              </a>
              <p className="font-mono text-xs uppercase tracking-wider text-[#D6F7E8]">
                WhatsApp
              </p>
            </div>

            <div className="glass-card bg-[#071D16] flex flex-col items-center justify-center gap-3 p-7 rounded-xl hover:border-[#5EBE97]/60 transition-colors">
              <a
                href={PORTFOLIO_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn"
                title="LinkedIn"
                className="w-14 h-14 rounded-xl bg-[#0E3B2E] border border-[#174D38] flex items-center justify-center text-[#5EBE97] hover:bg-[#2E7D5B] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:scale-105 transition-all duration-200"
              >
                <Linkedin className="w-6 h-6" />
              </a>
              <p className="font-mono text-xs uppercase tracking-wider text-[#D6F7E8]">
                LinkedIn
              </p>
            </div>

            <div className="glass-card bg-[#071D16] flex flex-col items-center justify-center gap-3 p-7 rounded-xl hover:border-[#5EBE97]/60 transition-colors">
              <a
                href={PORTFOLIO_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Explore GitHub repositories"
                title="GitHub"
                className="w-14 h-14 rounded-xl bg-[#0E3B2E] border border-[#174D38] flex items-center justify-center text-[#5EBE97] hover:bg-[#2E7D5B] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:scale-105 transition-all duration-200"
              >
                <Github className="w-6 h-6" />
              </a>
              <p className="font-mono text-xs uppercase tracking-wider text-[#D6F7E8]">
                GitHub
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-7" delayMs={100}>
            <form
              onSubmit={handleSubmit}
              className="glass-card bg-[#071D16] p-7 sm:p-9 rounded-2xl space-y-5 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-wider text-[#D6F7E8]/80 mb-2"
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
                    className="w-full px-4 py-3 rounded-lg bg-[#0E3B2E] border border-[#174D38] text-[#D6F7E8] placeholder:text-[#D6F7E8]/45 focus:outline-none focus:border-[#5EBE97] transition-colors text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#D6F7E8]/80 mb-2"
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
                    className="w-full px-4 py-3 rounded-lg bg-[#0E3B2E] border border-[#174D38] text-[#D6F7E8] placeholder:text-[#D6F7E8]/45 focus:outline-none focus:border-[#5EBE97] transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-xs uppercase tracking-wider text-[#D6F7E8]/80 mb-2"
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
                  className="w-full px-4 py-3 rounded-lg bg-[#0E3B2E] border border-[#174D38] text-[#D6F7E8] placeholder:text-[#D6F7E8]/45 focus:outline-none focus:border-[#5EBE97] transition-colors text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-wider text-[#D6F7E8]/80 mb-2"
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
                  className="w-full px-4 py-3 rounded-lg bg-[#0E3B2E] border border-[#174D38] text-[#D6F7E8] placeholder:text-[#D6F7E8]/45 focus:outline-none focus:border-[#5EBE97] transition-colors text-sm resize-y"
                />
              </div>

              {status === 'unconfigured' && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-[#0E3B2E] border border-[#5EBE97]/50 text-sm text-[#D6F7E8]">
                  <AlertCircle className="w-5 h-5 text-[#5EBE97] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#D6F7E8]">
                      Form backend not configured yet
                    </p>
                    <p className="text-[#D6F7E8]/75 mt-1">
                      Add your Formspree endpoint in{' '}
                      <code className="font-mono text-xs text-[#5EBE97]">
                        src/data/portfolioData.ts
                      </code>{' '}
                      to enable direct submissions, or reach out via{' '}
                      <a
                        href={`mailto:${PORTFOLIO_CONFIG.email}`}
                        className="text-[#5EBE97] underline decoration-[#5EBE97]/60"
                      >
                        email
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-[#2E7D5B] text-sm text-[#D6F7E8]">
                  <CheckCircle2 className="w-5 h-5 text-[#D6F7E8] shrink-0" />
                  <span>Thank you! Your message has been sent successfully.</span>
                </div>
              )}

              {status === 'error' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-[#0E3B2E] border border-[#5EBE97]/60 text-sm text-[#D6F7E8]">
                  <AlertCircle className="w-5 h-5 text-[#5EBE97] shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md bg-[#2E7D5B] text-[#D6F7E8] border border-[#5EBE97]/40 font-semibold text-sm hover:bg-[#5EBE97] hover:text-[#071D16] hover:border-[#5EBE97] disabled:opacity-60 transition-all duration-200 cursor-pointer"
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
