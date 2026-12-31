import React, { useEffect, useState } from 'react';
import { BrandMark } from './Navbar';
import { fetchHealth } from '../lib/api';
import ScrollReveal from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

export default function Footer({ onOpenAdmin }) {
  const { t } = useLanguage();
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((res) => {
        if (!active) return;
        setApiStatus(res?.status === 'ok' ? 'online' : 'offline');
      })
      .catch(() => {
        if (!active) return;
        setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="bg-[#FAF9F6] py-10">
      <ScrollReveal className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7" />
            <div>
              <p className="text-sm font-semibold text-[#111827] leading-none">
                {t.brand.name}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">{t.brand.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4B5563]">
            <a href="#how-it-works" className="hover:text-[#111827]">
              {t.nav.howItWorks}
            </a>
            <a href="#catalog" className="hover:text-[#111827]">
              {t.nav.catalog}
            </a>
            <a href="#verify-partner" className="hover:text-[#111827]">
              {t.nav.verifyPartner}
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                if (onOpenAdmin) {
                  e.preventDefault();
                  onOpenAdmin();
                }
              }}
              className="hover:text-[#111827] text-[#6B7280]"
            >
              Admin
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
          <div className="inline-flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                apiStatus === 'online'
                  ? 'bg-[#1B4332]'
                  : apiStatus === 'offline'
                  ? 'bg-[#DC2626]'
                  : 'bg-[#9CA3AF]'
              }`}
              aria-hidden="true"
            />
            <span>
              {t.footer.apiPrefix}{' '}
              {apiStatus === 'online'
                ? t.footer.apiOnline
                : apiStatus === 'offline'
                ? t.footer.apiOffline
                : t.footer.apiChecking}
            </span>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}
