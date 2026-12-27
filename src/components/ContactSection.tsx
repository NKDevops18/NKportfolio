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
    <section id="contact" className="py-24 lg:py-32 bg-[#1A1A1A] text-[#D9D9D9]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#6B6B6B]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#D9D9D9] font-medium">
              Contact
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFFFFF] mb-6">
            Have an Idea? Let&apos;s Build Something.
          </h2>
          <p className="text-base sm:text-lg text-[#D9D9D9]/75 max-w-2xl leading-relaxed mb-14">
            I&apos;m always interested in connecting with professionals, exploring new
            opportunities, collaborating on technical projects, and learning from the
            technology community.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealOnScroll className="lg:col-span-5 space-y-4">
            <a
              href={`mailto:${PORTFOLIO_CONFIG.email}`}
              className="glass-card bg-[#0B0B0B] flex items-center gap-4 p-5 rounded-xl hover:border-[#6B6B6B] transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#1A1A1A] border border-[#333333] flex items-center justify-center">
                <Mail className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6B6B6B]">
                  Email
                </p>
                <p className="text-sm sm:text-base font-medium text-[#D9D9D9] group-hover:text-[#FFFFFF] transition-colors break-all">
                  {PORTFOLIO_CONFIG.email}
                </p>
              </div>
            </a>

            <a
              href={`tel:${PORTFOLIO_CONFIG.phone.replace(/\s+/g, '')}`}
              className="glass-card bg-[#0B0B0B] flex items-center gap-4 p-5 rounded-xl hover:border-[#6B6B6B] transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#1A1A1A] border border-[#333333] flex items-center justify-center">
                <Phone className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6B6B6B]">
                  Phone
                </p>
                <p className="text-sm sm:text-base font-medium text-[#D9D9D9] group-hover:text-[#FFFFFF] transition-colors">
                  {PORTFOLIO_CONFIG.phone}
                </p>
              </div>
            </a>

            <a
              href={PORTFOLIO_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card bg-[#0B0B0B] flex items-center gap-4 p-5 rounded-xl hover:border-[#6B6B6B] transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#1A1A1A] border border-[#333333] flex items-center justify-center">
                <Linkedin className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6B6B6B]">
                  LinkedIn
                </p>
                <p className="text-sm sm:text-base font-medium text-[#D9D9D9] group-hover:text-[#FFFFFF] transition-colors">
                  Connect on LinkedIn
                </p>
              </div>
            </a>

            <a
              href={PORTFOLIO_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card bg-[#0B0B0B] flex items-center gap-4 p-5 rounded-xl hover:border-[#6B6B6B] transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-[#1A1A1A] border border-[#333333] flex items-center justify-center">
                <Github className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6B6B6B]">
                  GitHub
                </p>
                <p className="text-sm sm:text-base font-medium text-[#D9D9D9] group-hover:text-[#FFFFFF] transition-colors">
                  Explore Repositories
                </p>
              </div>
            </a>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-7" delayMs={100}>
            <form
              onSubmit={handleSubmit}
              className="glass-card bg-[#0B0B0B] p-7 sm:p-9 rounded-2xl space-y-5 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-wider text-[#D9D9D9]/75 mb-2"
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
                    className="w-full px-4 py-3 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#FFFFFF] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#FFFFFF] transition-colors text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#D9D9D9]/75 mb-2"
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
                    className="w-full px-4 py-3 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#FFFFFF] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#FFFFFF] transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-xs uppercase tracking-wider text-[#D9D9D9]/75 mb-2"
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
                  className="w-full px-4 py-3 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#FFFFFF] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#FFFFFF] transition-colors text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-wider text-[#D9D9D9]/75 mb-2"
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
                  className="w-full px-4 py-3 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#FFFFFF] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#FFFFFF] transition-colors text-sm resize-y"
                />
              </div>

              {status === 'unconfigured' && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-[#1A1A1A] border border-[#6B6B6B] text-sm text-[#D9D9D9]">
                  <AlertCircle className="w-5 h-5 text-[#FFFFFF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#FFFFFF]">
                      Form backend not configured yet
                    </p>
                    <p className="text-[#D9D9D9]/75 mt-1">
                      Add your Formspree endpoint in{' '}
                      <code className="font-mono text-xs text-[#FFFFFF]">
                        src/data/portfolioData.ts
                      </code>{' '}
                      to enable direct submissions, or reach out via{' '}
                      <a
                        href={`mailto:${PORTFOLIO_CONFIG.email}`}
                        className="text-[#FFFFFF] underline decoration-[#6B6B6B]"
                      >
                        email
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-[#FFFFFF] text-sm text-[#0B0B0B]">
                  <CheckCircle2 className="w-5 h-5 text-[#0B0B0B] shrink-0" />
                  <span>Thank you! Your message has been sent successfully.</span>
                </div>
              )}

              {status === 'error' && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-[#1A1A1A] border border-[#6B6B6B] text-sm text-[#FFFFFF]">
                  <AlertCircle className="w-5 h-5 text-[#D9D9D9] shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md bg-[#FFFFFF] text-[#0B0B0B] border border-[#FFFFFF] font-semibold text-sm hover:bg-[#D9D9D9] hover:border-[#D9D9D9] disabled:opacity-60 transition-all duration-200 cursor-pointer"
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
