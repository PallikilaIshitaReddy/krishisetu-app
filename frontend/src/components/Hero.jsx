import React from 'react';
import {
  ArrowRight,
  QrCode,
  ShieldCheck,
  Store,
  CheckCircle2,
  FlaskConical
} from 'lucide-react';
import ScrollReveal from './ScrollReveal';

export default function Hero({ onBecomeEntrepreneur, onQuickVerify }) {
  return (
    <section className="relative border-b border-[#E5E7EB] bg-[#FAF9F6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <ScrollReveal immediate delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#D8F3DC] border border-[#B7E4C7] px-3 py-1 text-xs font-medium text-[#1B4332] mb-6">
                <ShieldCheck className="w-3.5 h-3.5" />
                Trusted Rural Input Network
              </div>
            </ScrollReveal>

            <ScrollReveal immediate delay={60}>
              <h1 className="text-[36px] sm:text-[46px] lg:text-[52px] font-semibold leading-[1.09] tracking-[-0.025em] text-[#111827] max-w-2xl">
                Authentic Agri-Inputs, Online &amp; Through Your Local Village Kendra.
              </h1>
            </ScrollReveal>

            <ScrollReveal immediate delay={120}>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.65] text-[#4B5563] max-w-xl">
                KrishiSetu connects farmers directly to lab-tested seeds, fertilizers,
                and crop protection—eliminating counterfeit risks and middleman markups
                through QR-verified batches and neighborhood micro-franchises.
              </p>
            </ScrollReveal>

            <ScrollReveal immediate delay={180}>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-5 py-3 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150 ease-out"
                >
                  Explore Inputs
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onBecomeEntrepreneur}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1B4332]/25 bg-white px-5 py-3 text-sm font-medium text-[#1B4332] hover:border-[#1B4332] hover:bg-[#F4FBF6] active:scale-[0.98] transition-all duration-150 ease-out"
                >
                  <Store className="w-4 h-4" />
                  Become a Village Entrepreneur
                </button>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Minimal Editorial Ledger Preview */}
          <ScrollReveal immediate delay={140} className="lg:col-span-5">
            <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden transition-colors duration-200 hover:border-[#1B4332]/40">
              <div className="px-5 py-3.5 border-b border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B7280]">
                  Sample Verified Passport
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-medium text-[#1B4332]">
                  <CheckCircle2 className="w-3 h-3" />
                  Lab Passed
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#6B7280]">Product Batch</p>
                    <h2 className="text-[17px] font-semibold text-[#111827] mt-0.5">
                      HD-3086 Sharbati Wheat Seed
                    </h2>
                    <p className="text-sm text-[#4B5563] mt-0.5">
                      40 kg bag · Narmada Foundation Seeds
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5 text-[#1B4332]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E5E7EB]">
                  <div className="rounded-lg bg-[#FAF9F6] border border-[#E5E7EB] p-3">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#6B7280]">
                      Batch Code
                    </p>
                    <p className="text-sm font-semibold text-[#111827] tabular-nums mt-1">
                      KS-SEED-2026
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#FAF9F6] border border-[#E5E7EB] p-3">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#6B7280]">
                      Direct Price
                    </p>
                    <p className="text-sm font-semibold text-[#1B4332] tabular-nums mt-1">
                      ₹1,420{' '}
                      <span className="text-xs font-normal text-[#6B7280] line-through">
                        ₹1,580
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs text-[#4B5563]">
                  <span className="inline-flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#1B4332]" />
                    99.4% Purity · 98% Germination
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickVerify('KS-SEED-2026')}
                    className="font-medium text-[#1B4332] hover:underline underline-offset-2 active:scale-[0.98] transition-transform"
                  >
                    Verify live →
                  </button>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-[#E5E7EB] bg-[#FAF9F6] grid grid-cols-3 divide-x divide-[#E5E7EB] text-center">
                <div className="px-2">
                  <p className="text-sm font-semibold text-[#111827] tabular-nums">100%</p>
                  <p className="text-[11px] text-[#6B7280]">Sealed Batches</p>
                </div>
                <div className="px-2">
                  <p className="text-sm font-semibold text-[#111827] tabular-nums">₹0</p>
                  <p className="text-[11px] text-[#6B7280]">Middleman Cut</p>
                </div>
                <div className="px-2">
                  <p className="text-sm font-semibold text-[#111827] tabular-nums">24h</p>
                  <p className="text-[11px] text-[#6B7280]">Kendra Dispatch</p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Minimal Trust Bar */}
        <ScrollReveal immediate delay={240}>
          <div className="mt-14 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-[13px] font-medium text-[#4B5563]">
            <span>100% QR-Verified Batches</span>
            <span className="hidden sm:inline text-[#1B4332]" aria-hidden="true">•</span>
            <span>Assisted Village Ordering</span>
            <span className="hidden sm:inline text-[#1B4332]" aria-hidden="true">•</span>
            <span>Low-Investment Micro-Franchise</span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
