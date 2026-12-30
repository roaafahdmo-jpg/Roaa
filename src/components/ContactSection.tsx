import {useState, type FormEvent} from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import {PROFILE} from '../data/portfolio';

interface ContactSectionProps {
  onToast: (message: string) => void;
}

export function ContactSection({onToast}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      onToast('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast(PROFILE.email);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      onToast('Please fill in all fields');
      return;
    }
    setSent(true);
    onToast('Message ready to send!');
  };

  const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${name.trim()}`,
  )}&body=${encodeURIComponent(message.trim())}`;

  return (
    <section
      id="contact"
      className="py-24 sm:py-32 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#27272A]/70 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left info */}
        <div className="lg:col-span-6 space-y-8">
          <div>
            <p className="text-xs font-heading tracking-[0.25em] uppercase text-[#E5D3B3] mb-3">
              04. Get in Touch
            </p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#F5F5F7] leading-tight">
              Let&apos;s Create
              <br />
              Something Great.
            </h2>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3 text-[#A1A1AA]">
              <MapPin className="w-5 h-5 text-[#E5D3B3] shrink-0" aria-hidden="true" />
              <span>{PROFILE.location}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-3 text-[#F5F5F7] hover:text-[#E5D3B3] transition-colors font-medium"
              >
                <Mail className="w-5 h-5 text-[#E5D3B3] shrink-0" aria-hidden="true" />
                <span>{PROFILE.email}</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#141418] border border-[#27272A] text-[#A1A1AA] hover:text-[#E5D3B3] hover:border-[#E5D3B3] transition-colors"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#E5D3B3]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="pt-4">
              <a
                href={PROFILE.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#141418] border border-[#27272A] hover:border-[#E5D3B3] text-[#F5F5F7] hover:text-[#E5D3B3] transition-all duration-200 font-medium text-sm"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Right form */}
        <div className="lg:col-span-6">
          {sent ? (
            <div className="bg-[#141418] border border-[#27272A] rounded-3xl p-8 sm:p-10 space-y-5">
              <h3 className="font-display font-bold text-2xl text-[#F5F5F7]">
                Ready to send
              </h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Thank you, {name}. Open this message in your email app or continue directly on
                WhatsApp.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-heading font-semibold text-xs uppercase tracking-wider hover:bg-[#E5D3B3] transition-colors"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Open Email App</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-5 py-3 rounded-full border border-[#27272A] text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#E5D3B3] transition-colors"
                >
                  Write Another
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#141418] border border-[#27272A] rounded-3xl p-6 sm:p-10 space-y-5"
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-heading tracking-widest uppercase text-[#A1A1AA] mb-2"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#0B0B0D] border border-[#27272A] text-[#F5F5F7] placeholder-zinc-600 focus:outline-none focus:border-[#E5D3B3] transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-heading tracking-widest uppercase text-[#A1A1AA] mb-2"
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
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#0B0B0D] border border-[#27272A] text-[#F5F5F7] placeholder-zinc-600 focus:outline-none focus:border-[#E5D3B3] transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-heading tracking-widest uppercase text-[#A1A1AA] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project or idea..."
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#0B0B0D] border border-[#27272A] text-[#F5F5F7] placeholder-zinc-600 focus:outline-none focus:border-[#E5D3B3] transition-colors resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#F5F5F7] text-[#0B0B0D] font-heading font-semibold text-sm tracking-wider uppercase hover:bg-[#E5D3B3] transition-colors flex items-center justify-center gap-2"
              >
                <span>Send Message</span>
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
