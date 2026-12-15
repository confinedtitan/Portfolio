import { useRef, useState } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiMail, HiPhone, HiLocationMarker, HiCheckCircle, HiExclamationCircle, HiClipboardCopy, HiExternalLink } from 'react-icons/hi';
import Magnetic from './Magnetic';
import MeshGradient from './MeshGradient';
import HelloWord from './HelloWord';
import CutButton from './ui/CutButton';
import SectionTitle from './ui/SectionTitle';
import useGsapScope from '../lib/useGsapScope';
import { revealLines, revealUp, rise } from '../lib/reveal';
import { submitContact, copyEmail, contactMode } from '../lib/contactSubmit';
import { profile, socials, contact } from '../data/portfolio';

const contactLinks = [
  { icon: FaGithub, label: 'GitHub', value: socials.github.value, href: socials.github.href },
  { icon: FaLinkedin, label: 'LinkedIn', value: socials.linkedin.value, href: socials.linkedin.href },
  { icon: HiMail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { icon: HiPhone, label: 'Phone', value: profile.phone, href: profile.phoneHref },
  { icon: HiLocationMarker, label: 'Location', value: profile.location, href: null },
];

const EMPTY = { name: '', email: '', subject: '', message: '', botcheck: '' };

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please tell me your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'That email address looks off.';
  if (f.subject.trim().length < 2) e.subject = 'What is this about?';
  if (f.message.trim().length < 10) e.message = 'A few more words, please (10+ characters).';
  return e;
}

function Field({ id, label, error, as: Tag = 'input', ...props }) {
  return (
    <div className="relative">
      <Tag
        id={id}
        name={id}
        placeholder=" "
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`peer block w-full bg-transparent border-0 border-b px-0 pt-6 pb-2 text-[#F1F5F9] text-base focus:outline-none focus:ring-0 transition-colors ${
          error ? 'border-rose-400/70' : 'border-white/15 focus:border-cyan-400'
        } ${Tag === 'textarea' ? 'resize-none' : ''}`}
        {...props}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-1.5 text-xs tracking-wide text-[#94A3B8] transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-cyan-400"
      >
        {label}
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Contact() {
  const ref = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [feedback, setFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  useGsapScope(ref, ({ root }) => {
    root.querySelectorAll('[data-split]').forEach((el) => revealLines(el));
    revealUp(root.querySelectorAll('[data-reveal]'));
    rise(root.querySelectorAll('[data-row]'), root.querySelector('[data-rows]'), { y: 24, stagger: 0.08, duration: 0.8, start: 'top 85%' });
    rise(root.querySelector('[data-form]'), root.querySelector('[data-form]'), { y: 40, duration: 1 });
    rise(root.querySelector('[data-hello-panel]'), root.querySelector('[data-hello-panel]'), { y: 50, duration: 1.1, start: 'top 90%' });
  });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onCopy = async () => {
    const ok = await copyEmail();
    setCopied(ok ? 'yes' : 'no');
    setTimeout(() => setCopied(false), 2200);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    if (form.botcheck) {
      // Honeypot tripped: pretend success, send nothing.
      setStatus('sent');
      setFeedback('Message sent! I will get back to you soon.');
      return;
    }
    setStatus('sending');
    try {
      const res = await submitContact(form);
      setFeedback(res.message);
      setStatus('sent');
      if (res.mode !== 'mailto') setForm(EMPTY); // keep the text if a mail client may not have opened
    } catch (err) {
      setFeedback(err.message || 'Something went wrong. Please email me directly.');
      setStatus('error');
    }
  };

  return (
    <section id="contact" ref={ref} className="py-28 lg:py-36 relative overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle index="06" eyebrow="Get In Touch" title="Contact" />

        {/* Drifting-light panel: the headline, the address, and a giant mailto word */}
        <div
          data-hello-panel
          className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#07080f] mb-20 lg:mb-28 min-h-[34rem] lg:min-h-[44rem] flex flex-col p-6 sm:p-9 lg:p-12"
        >
          <MeshGradient className="-z-10" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#07080f]/70 via-transparent to-transparent" aria-hidden="true" />

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs text-white/85">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
                </span>
                Open to internships, freelance and collaborations
              </p>
              <h3 className="mt-6 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-white">{contact.heading}</h3>
              <p className="mt-4 text-white/75 leading-relaxed">{contact.blurb}</p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-2 pl-4">
              <a href={`mailto:${profile.email}`} className="font-mono text-sm text-white hover:text-cyan-200 transition-colors truncate">
                {profile.email}
              </a>
              <button
                type="button"
                onClick={onCopy}
                aria-live="polite"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-medium text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                {copied === 'yes' ? (
                  <><HiCheckCircle size={14} aria-hidden="true" /> Copied</>
                ) : copied === 'no' ? (
                  'Copy failed'
                ) : (
                  <><HiClipboardCopy size={14} aria-hidden="true" /> Copy</>
                )}
              </button>
            </div>
          </div>

          <div className="mt-auto h-[min(26rem,44vh)] min-h-[200px] pt-10 pb-6">
            <HelloWord href={`mailto:${profile.email}`} label={`Email ${profile.email}`} />
          </div>

          <div className="flex flex-wrap gap-2">
            {[socials.github, socials.linkedin].map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-2 text-xs text-white/90 hover:bg-white/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                {s.value}
              </a>
            ))}
            <span className="rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-2 text-xs text-white/90">{profile.location}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-14 lg:gap-20">
          {/* Links */}
          <ul data-rows className="lg:col-span-5 min-w-0 self-start border-t border-white/10">
            {contactLinks.map(({ icon: Icon, label, value, href }) => {
              const inner = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/10 bg-white/5 text-cyan-400 transition-colors group-hover:border-cyan-400/50">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs tracking-wide text-[#94A3B8]">{label}</span>
                    <span className="block truncate text-[#F1F5F9]">{value}</span>
                  </span>
                  {href && (
                    <HiExternalLink
                      size={18}
                      className="shrink-0 text-white/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-400"
                      aria-hidden="true"
                    />
                  )}
                </>
              );
              return (
                <li key={label} data-row className="border-b border-white/10">
                  {href ? (
                    <a
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="group flex items-center gap-4 py-4 transition-colors hover:bg-white/[0.03] px-1"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className="group flex items-center gap-4 py-4 px-1">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Form */}
          <div data-form className="lg:col-span-7 min-w-0">
            <form onSubmit={onSubmit} noValidate className="space-y-7" aria-label="Contact form">
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-7">
                <Field id="name" label="Name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} />
                <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
              </div>
              <Field id="subject" label="Subject" value={form.subject} onChange={onChange} error={errors.subject} />
              <Field id="message" label="Message" as="textarea" rows={5} value={form.message} onChange={onChange} error={errors.message} />

              {/* Honeypot — hidden from people, bots fill it */}
              <input
                type="text"
                name="botcheck"
                value={form.botcheck}
                onChange={onChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Magnetic className="inline-flex">
                  <CutButton type="submit" variant="primary" size="lg" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : contactMode === 'mailto' ? 'Open in email app →' : 'Send Message →'}
                  </CutButton>
                </Magnetic>
                {contactMode === 'mailto' && status !== 'sent' && (
                  <p className="text-xs text-[#94A3B8] max-w-xs">
                    Opens your email app with this message ready to send to {profile.email}.
                  </p>
                )}
              </div>

              <div aria-live="polite" role="status">
                {status === 'sent' && (
                  <p className="flex items-start gap-3 border border-green-400/20 bg-green-400/10 p-4 text-sm text-green-400">
                    <HiCheckCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      {feedback}
                      {contactMode === 'mailto' && (
                        <>
                          {' '}
                          Nothing opened?{' '}
                          <button type="button" onClick={onCopy} className="underline underline-offset-2 hover:text-green-300">
                            Copy my email
                          </button>{' '}
                          and send it from your own client.
                        </>
                      )}
                    </span>
                  </p>
                )}
                {status === 'error' && (
                  <p className="flex items-start gap-3 border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
                    <HiExclamationCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{feedback}</span>
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
