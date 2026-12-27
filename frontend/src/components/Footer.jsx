import React, { useEffect, useState } from 'react';
import { BrandMark } from './Navbar';
import { fetchHealth } from '../lib/api';
import ScrollReveal from './ScrollReveal';

export default function Footer() {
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
                KrishiSetu
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Phygital Agri-Input Marketplace &amp; Rural Micro-Franchise Platform
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4B5563]">
            <a href="#how-it-works" className="hover:text-[#111827]">
              How It Works
            </a>
            <a href="#catalog" className="hover:text-[#111827]">
              Inputs Catalog
            </a>
            <a href="#verify-partner" className="hover:text-[#111827]">
              Verify &amp; Partner
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>© {new Date().getFullYear()} KrishiSetu (Placeholder Brand). Demo data seeded locally.</p>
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
              API:{' '}
              {apiStatus === 'online'
                ? 'Connected'
                : apiStatus === 'offline'
                ? 'Offline'
                : 'Checking...'}
            </span>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}
