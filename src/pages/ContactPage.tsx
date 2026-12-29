import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest, isValidExternalHref } from '../lib/api.ts';

export function ContactPage() {
  const { site, toast } = useSite();
  const [searchParams] = useSearchParams();
  const contact = site?.settings.contact;

  usePageMeta(
    'Contact Us | CQRN',
    'Get in touch with the Centre for Qur’anic Reciters, Nigeria (CQRN) for inquiries, branch coordination, and institutional collaboration.',
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const socialLinks = [
    { label: 'Facebook', url: contact?.socialLinks.facebook || '' },
    { label: 'X (Twitter)', url: contact?.socialLinks.x || '' },
    { label: 'Instagram', url: contact?.socialLinks.instagram || '' },
    { label: 'YouTube', url: contact?.socialLinks.youtube || '' },
    { label: 'LinkedIn', url: contact?.socialLinks.linkedin || '' },
  ].filter((item) => isValidExternalHref(item.url));

  const whatsappDigits = (contact?.whatsappNumber || '').replaceAll(/\D/g, '');
  const mapUrl = contact?.officialAddress && isValidExternalHref(contact?.googleMapsEmbedUrl || '')
    ? contact!.googleMapsEmbedUrl
    : '';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          phoneNumber,
          subject,
          message,
          website,
        }),
      });
      setSubmittedMsg(res.message);
      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setSubject('');
      setMessage('');
      toast('Message sent successfully.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send your message.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">Get in Touch</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Contact Us
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Reach out to the Centre for Qur’anic Reciters, Nigeria for institutional inquiries, program information, and stakeholder collaboration.
          </p>
        </div>
      </section>

      <section className="bg-[#F7FAFD]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Contact Information */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#0756A5]/12 bg-white p-7">
              <h2 className="font-display text-xl font-bold text-[#07346B]">
                Official Contact Details
              </h2>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" />
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Office Address</p>
                    <p className="mt-1 text-[#202B3C]">
                      {contact?.officialAddress || 'To be published once confirmed by CQRN.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" />
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Telephone</p>
                    {contact?.phoneNumber ? (
                      <a
                        href={`tel:${contact.phoneNumber.replaceAll(/\s+/g, '')}`}
                        className="mt-1 inline-block font-medium text-[#0756A5] hover:underline tabular-nums"
                      >
                        {contact.phoneNumber}
                      </a>
                    ) : (
                      <p className="mt-1 text-[#202B3C]">Not yet published</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" />
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Email Address</p>
                    {contact?.emailAddress ? (
                      <a
                        href={`mailto:${contact.emailAddress}`}
                        className="mt-1 inline-block font-medium text-[#0756A5] hover:underline break-all"
                      >
                        {contact.emailAddress}
                      </a>
                    ) : (
                      <p className="mt-1 text-[#202B3C]">Not yet published</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" />
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Office Working Hours</p>
                    <p className="mt-1 text-[#202B3C]">
                      {contact?.workingHours || 'Not yet published'}
                    </p>
                  </div>
                </div>
              </div>

              {(whatsappDigits || contact?.phoneNumber || contact?.emailAddress) ? (
                <div className="mt-7 flex flex-wrap gap-3 border-t border-[#0756A5]/10 pt-6">
                  {whatsappDigits ? (
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  ) : null}
                  {contact?.phoneNumber ? (
                    <a
                      href={`tel:${contact.phoneNumber.replaceAll(/\s+/g, '')}`}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                    >
                      <Phone className="h-4 w-4" />
                      Call Now
                    </a>
                  ) : null}
                </div>
              ) : null}

              {socialLinks.length > 0 ? (
                <div className="mt-6 border-t border-[#0756A5]/10 pt-5">
                  <p className="text-xs font-semibold text-[#687586]">Social Media</p>
                  <div className="mt-2.5 flex flex-wrap gap-4 text-sm font-medium text-[#0756A5]">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {mapUrl ? (
              <div className="overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white">
                <iframe
                  title="CQRN Official Office Location"
                  src={mapUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            ) : null}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#0756A5]/12 bg-white p-7 sm:p-9">
              <h2 className="font-display text-2xl font-bold text-[#07346B]">
                Send a Message
              </h2>
              <p className="mt-2 text-sm text-[#687586]">
                Messages submitted here are delivered directly to the CQRN Administrator Dashboard.
              </p>

              {submittedMsg ? (
                <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#14532D]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#16A34A]" />
                  <span>{submittedMsg}</span>
                </div>
              ) : null}

              {errorMsg ? (
                <div className="mt-6 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-4 text-sm text-[#7F1D1D]">
                  {errorMsg}
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-[#202B3C]">
                      Full Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-[#202B3C]">
                      Email Address <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#202B3C]">
                      Phone Number <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 ..."
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#202B3C]">
                      Subject <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject of your inquiry"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-[#202B3C]">
                    Message <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message clearly..."
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
