import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function BrandMark({ className = 'w-8 h-8' }) {
  return (
    <div
      className={`${className} rounded-lg bg-[#1B4332] flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 17C6.8 13.8 9.4 12.2 12 12.2C14.6 12.2 17.2 13.8 20 17"
          stroke="#D8F3DC"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 12.2V5.5"
          stroke="#D8F3DC"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 8.2C14.3 5.7 16.9 5 18.6 5.4C18.4 7.7 16.3 9.7 12 9.7"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 9.7C9.7 7.2 7.1 6.5 5.4 6.9C5.6 9.2 7.7 11.2 12 11.2"
          stroke="#D8F3DC"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4 19.5H20"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </svg>
    </div>
  );
}

function LanguageToggle({ lang, setLang, ariaLabel }) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-[#E5E7EB] bg-white p-0.5 text-[11px] font-semibold shrink-0"
      role="group"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`rounded-full px-2.5 py-1 leading-none transition-colors duration-150 whitespace-nowrap ${
          lang === 'en'
            ? 'bg-[#1B4332] text-white'
            : 'text-[#4B5563] hover:text-[#111827]'
        }`}
      >
        EN
      </button>
      <span className="text-[#D1D5DB] px-0.5 select-none" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`rounded-full px-2.5 py-1 leading-none transition-colors duration-150 whitespace-nowrap ${
          lang === 'hi'
            ? 'bg-[#1B4332] text-white'
            : 'text-[#4B5563] hover:text-[#111827]'
        }`}
      >
        हिंदी
      </button>
    </div>
  );
}

export default function Navbar({ onApplyFranchise }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { label: t.nav.howItWorks, href: '#how-it-works' },
    { label: t.nav.catalog, href: '#catalog' },
    { label: t.nav.verifyPartner, href: '#verify-partner' }
  ];

  const handleApplyClick = () => {
    setMobileOpen(false);
    onApplyFranchise();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#"
          className="flex items-center gap-2.5 text-[#111827] hover:opacity-90 transition-opacity shrink-0"
        >
          <BrandMark />
          <div className="leading-none">
            <span className="text-[17px] font-semibold tracking-tight block">
              {t.brand.name}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#6B7280] block mt-0.5">
              {t.brand.subtitle}
            </span>
          </div>
        </a>

        <nav
          className="hidden md:flex items-center gap-5 lg:gap-7"
          aria-label={t.nav.primaryAria}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <LanguageToggle lang={lang} setLang={setLang} ariaLabel={t.nav.switchLanguage} />
          <button
            type="button"
            onClick={handleApplyClick}
            className="inline-flex items-center justify-center rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150 ease-out whitespace-nowrap"
          >
            {t.nav.applyFranchise}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E7EB] bg-white text-[#111827]"
          aria-label={t.nav.toggleMenu}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E7EB] bg-[#FFFFFF]">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#F3F4F6]">
              <span className="text-xs font-medium text-[#6B7280]">
                {t.nav.switchLanguage}
              </span>
              <LanguageToggle
                lang={lang}
                setLang={setLang}
                ariaLabel={t.nav.switchLanguage}
              />
            </div>

            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#374151] py-2 border-b border-[#F3F4F6] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleApplyClick}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150 ease-out"
            >
              {t.nav.applyFranchise}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
