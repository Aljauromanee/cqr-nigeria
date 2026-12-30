import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUp, ChevronDown, LayoutDashboard, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { isValidExternalHref } from '../lib/api.ts';
import { CqrnLogo } from './CqrnBrand.tsx';
import { CookieConsent, openCookieSettings } from './CookieConsent.tsx';
import { FloatingSupportWidgets } from './FloatingSupportWidgets.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

const PROFILE_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/board-of-trustees', label: 'Board of Trustees' },
  { to: '/faqs', label: '20 Frequently Asked Questions' },
];

const SECONDARY_LINKS = [
  { to: '/services', label: 'SERVICES', end: false },
  { to: '/offices', label: 'OFFICES', end: false },
  { to: '/blogs', label: 'BLOGS', end: false },
  { to: '/donate', label: 'DONATE', end: false },
  { to: '/contact', label: 'CONTACT', end: false },
];

const ARABIC_ORG_NAME = 'مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { site } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const settings = site?.settings;

  const orgName = settings?.organizationName || 'Centre for Qur’anic Reciters, Nigeria';
  const contact = settings?.contact;
  const socialLinks = contact?.socialLinks;

  const isProfileActive =
    location.pathname.startsWith('/about') ||
    location.pathname.startsWith('/board-of-trustees') ||
    location.pathname.startsWith('/faqs');

  useEffect(() => {
    setProfileOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const activeSocials = [
    { label: 'Facebook', url: socialLinks?.facebook || '' },
    { label: 'X', url: socialLinks?.x || '' },
    { label: 'Instagram', url: socialLinks?.instagram || '' },
    { label: 'TikTok', url: socialLinks?.tiktok || '' },
    { label: 'YouTube', url: socialLinks?.youtube || '' },
    { label: 'LinkedIn', url: socialLinks?.linkedin || '' },
  ].filter((item) => isValidExternalHref(item.url));

  const footerPhones = (contact?.phoneNumber || '')
    .split(/[,;\n]/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFD] text-[#202B3C]">
      <header className="sticky top-0 z-40 border-b border-[#0756A5]/12 bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto flex h-[70px] sm:h-[76px] max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
          {/* Zone 1: Uploaded Official Logo + Arabic & English Organization Name */}
          <Link
            to="/"
            className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5] lg:flex-none lg:shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <CqrnLogo logoUrl={settings?.logoMediaUrl} sizeClass="h-9 w-9 sm:h-11 sm:w-11 shrink-0" />
            <div className="min-w-0 flex-1 leading-tight text-left lg:flex-none">
              <span
                dir="rtl"
                lang="ar"
                className="block font-arabic text-[13px] sm:text-[16px] lg:text-[17px] font-bold leading-[1.65] py-0.5 tracking-normal text-[#07346B] text-left truncate"
              >
                {ARABIC_ORG_NAME}
              </span>
              <span className="block truncate text-[10px] sm:text-[11px] font-medium text-[#687586]">
                {orgName}
              </span>
            </div>
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `relative py-1 text-[13px] font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0756A5] ${
                  isActive
                    ? 'text-[#0756A5] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#0756A5]'
                    : 'text-[#202B3C]/80 hover:text-[#0756A5]'
                }`
              }
            >
              HOME
            </NavLink>

            {/* OUR PROFILE Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 py-1 text-[13px] font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0756A5] ${
                  isProfileActive || profileOpen
                    ? 'text-[#0756A5] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#0756A5]'
                    : 'text-[#202B3C]/80 hover:text-[#0756A5]'
                }`}
              >
                OUR PROFILE
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen ? (
                <div
                  role="menu"
                  aria-label="Our Profile submenu"
                  className="absolute left-0 top-full mt-3 w-64 overflow-hidden rounded-xl border border-[#0756A5]/15 bg-white p-1.5 shadow-lg"
                >
                  {PROFILE_LINKS.map((item) => {
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#EAF4FF] text-[#0756A5] font-semibold'
                            : 'text-[#202B3C] hover:bg-[#F7FAFD] hover:text-[#0756A5]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {SECONDARY_LINKS.map((item) => (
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

          {/* Zone 3: Register CTA + Theme Switch + Admin Dashboard + Mobile Toggle Bar */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0756A5] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#07346B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
            >
              Register Now
            </Link>

            <ThemeToggle />

            <Link
              to="/admin/login"
              title="Administrator Dashboard"
              aria-label="Administrator Dashboard"
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] text-[#07346B] transition-colors hover:bg-[#EAF4FF] hover:text-[#0756A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
            >
              <LayoutDashboard className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.8} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-[#0756A5]/25 bg-[#F7FAFD] text-[#07346B] transition-colors hover:bg-[#EAF4FF] hover:text-[#0756A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" strokeWidth={2} /> : <Menu className="h-5 w-5" strokeWidth={2} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen ? (
          <div className="animate-cqrn-pop border-t border-[#0756A5]/15 bg-white shadow-xl lg:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
              <div className="flex flex-col gap-1">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                    location.pathname === '/'
                      ? 'bg-[#EAF4FF] text-[#0756A5]'
                      : 'text-[#202B3C] hover:bg-[#F7FAFD] hover:text-[#0756A5]'
                  }`}
                >
                  HOME
                </Link>

                {/* Mobile OUR PROFILE Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileProfileOpen}
                    onClick={() => setMobileProfileOpen((prev) => !prev)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                      isProfileActive
                        ? 'bg-[#EAF4FF] text-[#0756A5]'
                        : 'text-[#202B3C] hover:bg-[#F7FAFD] hover:text-[#0756A5]'
                    }`}
                  >
                    <span>OUR PROFILE</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileProfileOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileProfileOpen ? (
                    <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#0756A5]/15 pl-3">
                      {PROFILE_LINKS.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                            location.pathname === item.to
                              ? 'bg-[#EAF4FF] text-[#0756A5]'
                              : 'text-[#687586] hover:bg-[#F7FAFD] hover:text-[#07346B]'
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>

                {SECONDARY_LINKS.map((item) => {
                  const active = location.pathname.startsWith(item.to);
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
          <div className="grid grid-cols-1 gap-10 text-center sm:grid-cols-2 lg:grid-cols-4 lg:text-left">
            {/* Column 1: Organization Identity */}
            <div>
              <div className="flex flex-col items-center gap-3 lg:flex-row lg:items-center">
                <CqrnLogo logoUrl={settings?.logoMediaUrl} sizeClass="h-12 w-12 shrink-0" />
                <div className="min-w-0">
                  <p dir="rtl" lang="ar" className="font-arabic text-base font-bold text-white leading-[1.7] py-0.5 text-center lg:text-left">
                    {ARABIC_ORG_NAME}
                  </p>
                  <p className="text-xs text-[#EAF4FF]/85 mt-0.5">{orgName}</p>
                  <p className="text-[11px] text-[#EAF4FF]/65 mt-0.5">
                    Established {settings?.foundedYear || 'August 2008'}
                  </p>
                </div>
              </div>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#EAF4FF]/80 lg:mx-0 lg:max-w-none">
                {settings?.footerDescription ||
                  'Centre for Qur’anic Reciters, Nigeria (CQRN) unites Qur’anic memorizers and institutions to preserve Qur’anic values, modernize the Tsangaya system, and advance sustainable community development.'}
              </p>
              {activeSocials.length > 0 ? (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[#EAF4FF] lg:justify-start">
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

            {/* Column 2: Quick Links */}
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
                  <Link to="/board-of-trustees" className="hover:text-white transition-colors">
                    Board of Trustees
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="hover:text-white transition-colors">
                    20 Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Explore & Support */}
            <div>
              <h2 className="font-display text-sm font-semibold tracking-wide text-white">
                Explore &amp; Support
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#EAF4FF]/80">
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
                  <Link to="/donate" className="hover:text-white transition-colors">
                    Donate &amp; Support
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
                  <p className="flex items-start justify-center gap-2.5 lg:justify-start">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#1684D8]" />
                    <span>{contact.officialAddress}</span>
                  </p>
                ) : null}
                {footerPhones.length > 0 ? (
                  <div className="flex items-start justify-center gap-2.5 lg:justify-start">
                    <Phone className="h-4 w-4 shrink-0 mt-0.5 text-[#1684D8]" />
                    <div className="flex flex-col gap-1">
                      {footerPhones.map((num) => (
                        <a
                          key={num}
                          href={`tel:${num.replace(/[^\d+]/g, '')}`}
                          className="hover:text-white transition-colors tabular-nums"
                        >
                          {num}
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
                {contact?.emailAddress ? (
                  <p className="flex items-center justify-center gap-2.5 lg:justify-start">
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

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-center text-xs text-[#EAF4FF]/70 lg:flex-row lg:items-center lg:text-left">
            <div className="flex flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-3 lg:justify-start">
              <p>{settings?.copyrightText || '© Centre for Qur’anic Reciters, Nigeria (CQRN). All rights reserved.'}</p>
              <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
              <p>
                Powered by:{' '}
                <a
                  href="https://softiehub.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline underline-offset-4 decoration-[#1684D8] hover:text-[#EAF4FF]"
                >
                  SoftieHub
                </a>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 lg:justify-end">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms and Conditions
              </Link>
              <button
                type="button"
                onClick={openCookieSettings}
                className="hover:text-white transition-colors"
              >
                Cookie Settings
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Back to top page
              </button>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsent />
      <FloatingSupportWidgets />
    </div>
  );
}
