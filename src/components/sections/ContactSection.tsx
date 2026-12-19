import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Youtube,
} from 'lucide-react';
import type { ContactInfo, SocialLinks } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';
import { MagneticButton } from '../animations/MagneticButton';

interface ContactSectionProps {
  contact: ContactInfo;
  socialLinks: SocialLinks;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  contact,
  socialLinks,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    // Validate locally first so an incomplete form never spends the server's rate limit
    const trimmed = {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    };
    const validationError =
      trimmed.name.length < 2
        ? 'Please enter your name (at least 2 characters).'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed.email)
        ? 'Please enter a valid email address.'
        : trimmed.subject.length < 2
        ? 'Please enter a subject (at least 2 characters).'
        : trimmed.message.length < 10
        ? 'Message must be at least 10 characters.'
        : '';
    if (validationError) {
      setStatus('error');
      setFeedback(validationError);
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          ...trimmed,
          website: honeypot,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        setStatus('error');
        setFeedback(
          result?.error ||
            'Unable to dispatch transmission. Please verify fields or email directly.'
        );
        return;
      }

      setStatus('success');
      setFeedback('Transmission delivered successfully. Thank you for reaching out.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error while dispatching transmission. Please email directly.');
    }
  };

  const socialItems = [
    { label: 'GitHub', url: socialLinks.github, icon: Github },
    { label: 'LinkedIn', url: socialLinks.linkedin, icon: Linkedin },
    { label: 'YouTube', url: socialLinks.youtube, icon: Youtube },
    { label: 'Instagram', url: socialLinks.instagram, icon: Instagram },
  ].filter((item) => Boolean(item.url && item.url.trim().length > 0));

  return (
    <section
      id="contact"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          index="08"
          kicker="TRANSMISSION READY"
          title="INITIATE TRANSMISSION"
          subtitle="Direct communication console for software engineering inquiries, collaborations, and opportunities."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Direct Channels & Social Links */}
          <div className="lg:col-span-5 space-y-4">
            <HudPanel chamferSize="md">
              <div className="p-6 space-y-5">
                <a
                  href={contact.phone ? `tel:${contact.phone.replace(/[^+\d]/g, '')}` : undefined}
                  className="flex items-start gap-3.5 group"
                >
                  <Phone className="h-4 w-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      PHONE
                    </div>
                    <div
                      className="mt-0.5 font-mono text-sm group-hover:underline underline-offset-4"
                      style={{ color: 'var(--text)' }}
                    >
                      {contact.phone}
                    </div>
                  </div>
                </a>

                <div className="h-px w-full" style={{ backgroundColor: 'var(--border)' }} />

                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-start gap-3.5 group"
                >
                  <Mail className="h-4 w-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      EMAIL
                    </div>
                    <div
                      className="mt-0.5 font-mono text-sm break-all group-hover:underline underline-offset-4"
                      style={{ color: 'var(--text)' }}
                    >
                      {contact.email}
                    </div>
                  </div>
                </a>

                <div className="h-px w-full" style={{ backgroundColor: 'var(--border)' }} />

                <div className="flex items-start gap-3.5">
                  <MapPin className="h-4 w-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      LOCATION
                    </div>
                    <div
                      className="mt-0.5 text-sm leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {contact.location}
                    </div>
                  </div>
                </div>
              </div>
            </HudPanel>

            {/* Real Social Links (Only valid URLs shown) */}
            {socialItems.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="chamfer-sm flex items-center justify-between gap-2 px-4 py-3.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors hover:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--surface)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                      }}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                        <span>{item.label}</span>
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Transmission Form */}
          <div className="lg:col-span-7">
            <HudPanel accentCorner chamferSize="lg">
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
                {/* Honeypot spam trap (visually hidden) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block mb-2 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      SENDER NAME *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block mb-2 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      RETURN EMAIL *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block mb-2 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    SUBJECT *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Project inquiry, role opportunity, or collaboration"
                    className="w-full px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                    style={{
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--border)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block mb-2 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    MESSAGE *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message..."
                    className="w-full px-4 py-3 text-sm outline-none resize-y transition-colors focus:border-[var(--accent)]"
                    style={{
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--border)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                {feedback && (
                  <div
                    role="status"
                    className="chamfer-sm px-4 py-3 flex items-start gap-3 text-xs sm:text-sm"
                    style={{
                      backgroundColor: 'var(--bg)',
                      border: `1px solid ${
                        status === 'success' ? 'var(--accent)' : '#ef4444'
                      }`,
                      color: 'var(--text)',
                    }}
                  >
                    {status === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                    )}
                    <div className="space-y-1">
                      <p>{feedback}</p>
                      {status === 'error' && (
                        <a
                          href={`mailto:${contact.email}?subject=${encodeURIComponent(subject || 'Portfolio Inquiry')}`}
                          className="inline-block font-mono text-[0.6875rem] underline underline-offset-4"
                          style={{ color: 'var(--accent)' }}
                        >
                          Open direct email client ({contact.email})
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <MagneticButton
                    type="submit"
                    variant="primary"
                    disabled={status === 'submitting'}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {status === 'submitting' ? 'TRANSMITTING...' : 'SEND TRANSMISSION'}
                    </span>
                  </MagneticButton>

                  <span
                    className="font-mono text-[0.625rem] uppercase tracking-[0.18em]"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    DIRECT TO {contact.email}
                  </span>
                </div>
              </form>
            </HudPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
