import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { isValidExternalHref } from '../lib/api.ts';
import { CqrnLogo } from './CqrnBrand.tsx';

const NAV_LINKS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/about', label: 'ABOUT US', end: false },
  { to: '/services', label: 'SERVICES', end: false },
  { to: '/offices', label: 'OFFICES', end: false },
  { to: '/blogs', label: 'BLOGS', end: false },
  { to: '/contact', label: 'CONTACT', end: false },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { site } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const settings = site?.settings;

  const orgName = settings?.organizationName || 'Centre for Qur’anic Reciters, Nigeria';
  const shortName = settings?.shortName || 'CQRN';
  const contact = settings?.contact;
  const socialLinks = contact?.socialLinks;

  const activeSocials = [
    { label: 'Facebook', url: socialLinks?.facebook || '' },
    { label: 'X (Twitter)', url: socialLinks?.x || '' },
    { label: 'Instagram', url: socialLinks?.instagram || '' },
    { label: 'YouTube', url: socialLinks?.youtube || '' },
    { label: 'LinkedIn', url: socialLinks?.linkedin || '' },
  ].filter((item) => isValidExternalHref(item.url));

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFD] text-[#202B3C]">
      <header className="sticky top-0 z-40 border-b border-[#0756A5]/12 bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Logo + Organization Name */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5] rounded-lg"
            onClick={() => setMobileOpen(false)}
          >
            <CqrnLogo logoUrl={settings?.logoMediaUrl} sizeClass="h-10 w-10 shrink-0" />
            <div className="min-w-0 leading-tight">
              <span className="block font-display text-sm font-bold tracking-tight text-[#07346B] sm:text-base">
                {shortName}
              </span>
              <span className="hidden xl:block truncate text-[11px] font-medium text-[#687586] max-w-[260px]">
                {orgName}
              </span>
            </div>
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-[13px] font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0756A5] ${
                    isActive
                      ? 'text-[#0756A5] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#0756A5]'
                      : 'text-[#202B3C]/80 hover:text-[#0756A5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Register CTA + Small Icon-Only Admin Dashboard Link */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0756A5] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#07346B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
            >
              Register Now
            </Link>

            <Link
              to="/admin/login"
              title="Administrator Dashboard"
              aria-label="Administrator Dashboard"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] text-[#07346B] transition-colors hover:bg-[#EAF4FF] hover:text-[#0756A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
            >
              <LayoutDashboard className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0756A5]/20 text-[#07346B] transition-colors hover:bg-[#EAF4FF] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen ? (
          <div className="border-t border-[#0756A5]/10 bg-white lg:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => {
                  const active = item.end
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#EAF4FF] text-[#0756A5]'
                          : 'text-[#202B3C] hover:bg-[#F7FAFD] hover:text-[#0756A5]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="mt-3 pt-3 border-t border-[#0756A5]/10">
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0756A5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#07346B]"
                  >
                    Register Now
                  </Link>
                </div>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#07346B]/15 bg-[#07346B] text-white no-print">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Organization Identity */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <CqrnLogo logoUrl={settings?.logoMediaUrl} sizeClass="h-11 w-11 shrink-0" />
                <div>
                  <p className="font-display text-base font-bold text-white leading-tight">
                    {orgName}
                  </p>
                  <p className="text-xs text-[#EAF4FF]/75 mt-0.5">
                    Established {settings?.foundedYear || 'August 2008'}
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#EAF4FF]/80">
                {settings?.footerDescription ||
                  'Centre for Qur’anic Reciters, Nigeria (CQRN) unites Qur’anic memorizers and institutions to preserve Qur’anic values, modernize the Tsangaya system, and advance sustainable community development.'}
              </p>
              {activeSocials.length > 0 ? (
                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-[#EAF4FF]">
                  {activeSocials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Quick Navigation */}
            <div>
              <h2 className="font-display text-sm font-semibold tracking-wide text-white">
                Quick Links
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#EAF4FF]/80">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link to="/offices" className="hover:text-white transition-colors">
                    Offices &amp; Branches
                  </Link>
                </li>
                <li>
                  <Link to="/blogs" className="hover:text-white transition-colors">
                    Blogs &amp; Updates
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-white transition-colors">
                    Candidate Registration
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Summary */}
            <div>
              <h2 className="font-display text-sm font-semibold tracking-wide text-white">
                Contact Information
              </h2>
              <div className="mt-4 space-y-3 text-sm text-[#EAF4FF]/80">
                {contact?.officialAddress ? (
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#1684D8]" />
                    <span>{contact.officialAddress}</span>
                  </p>
                ) : null}
                {contact?.phoneNumber ? (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#1684D8]" />
                    <a
                      href={`tel:${contact.phoneNumber.replaceAll(/\s+/g, '')}`}
                      className="hover:text-white transition-colors tabular-nums"
                    >
                      {contact.phoneNumber}
                    </a>
                  </p>
                ) : null}
                {contact?.emailAddress ? (
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#1684D8]" />
                    <a
                      href={`mailto:${contact.emailAddress}`}
                      className="hover:text-white transition-colors break-all"
                    >
                      {contact.emailAddress}
                    </a>
                  </p>
                ) : null}
                {!contact?.officialAddress && !contact?.phoneNumber && !contact?.emailAddress ? (
                  <p className="text-xs leading-relaxed text-[#EAF4FF]/65">
                    Official office address, telephone, and email details will be published here once confirmed by the Centre.
                  </p>
                ) : null}
                <div className="pt-2">
                  <Link
                    to="/contact"
                    className="inline-flex text-xs font-semibold text-[#EAF4FF] underline underline-offset-4 decoration-[#1684D8] hover:text-white"
                  >
                    Send an inquiry
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#EAF4FF]/70 sm:flex-row sm:items-center">
            <p>{settings?.copyrightText || '© Centre for Qur’anic Reciters, Nigeria (CQRN). All rights reserved.'}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms and Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
