import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Smartphone,
  QrCode,
  PackageCheck,
  Store,
  Users,
  Wallet,
  ArrowRight
} from 'lucide-react';
import ScrollReveal from './ScrollReveal';

const MODEL_DATA = {
  farmers: {
    id: 'farmers',
    label: 'For Farmers',
    summary:
      'Shop digitally with complete batch transparency, or get hands-on ordering help from a trusted neighbor at your village Kendra.',
    steps: [
      {
        number: '01',
        icon: Smartphone,
        title: 'Browse online or visit local micro-franchise',
        description:
          'Compare transparent direct prices on certified seeds, fertilizers, and crop protection from your phone or at the nearest KrishiSetu Kendra.'
      },
      {
        number: '02',
        icon: QrCode,
        title: 'QR-verified authentic input',
        description:
          'Every sealed pack carries a scannable batch code linked to manufacturer origin, government lab-test status, and exact expiry date.'
      },
      {
        number: '03',
        icon: PackageCheck,
        title: 'Doorstep or Kendra pickup',
        description:
          'Choose same-day or next-day collection at your village Kendra with a printed GST receipt, or request local last-mile delivery.'
      }
    ],
    footnote: 'Pay only direct MRP or lower — zero hidden advisory or broker fees.'
  },
  entrepreneurs: {
    id: 'entrepreneurs',
    label: 'For Rural Entrepreneurs',
    summary:
      'Launch a trusted local agri-input point in your village without heavy warehouse stock or working-capital risk.',
    steps: [
      {
        number: '01',
        icon: Store,
        title: 'Zero-inventory micro-franchise setup',
        description:
          'Get onboarded with verified signage, digital catalog access, and direct supply links—no bulk dead stock piling up in your shop.'
      },
      {
        number: '02',
        icon: Users,
        title: 'Assist local farmers with digital orders',
        description:
          'Help farmers verify batch authenticity, select the right seasonal input, and place pre-booked reservations in minutes.'
      },
      {
        number: '03',
        icon: Wallet,
        title: 'Earn transparent commission per order',
        description:
          'See your exact per-unit margin upfront on every SKU before confirming orders, with predictable weekly settlement to your bank.'
      }
    ],
    footnote:
      'Ideal for agri-graduates, Kirana owners, FPO representatives, and progressive farmers.'
  }
};

export default function PhygitalModel() {
  const [activeTab, setActiveTab] = useState('farmers');
  const current = MODEL_DATA[activeTab];

  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const updateIndicator = useCallback(() => {
    const activeButton = tabRefs.current[activeTab];
    if (!activeButton) return;
    setIndicator({
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
      ready: true
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    const container = tabListRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateIndicator);
      return () => window.removeEventListener('resize', updateIndicator);
    }
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(container);
    return () => ro.disconnect();
  }, [updateIndicator]);

  return (
    <section
      id="how-it-works"
      className="border-b border-[#E5E7EB] bg-white py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#111827]">
              How the Phygital Model Works
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
              Digital price discovery and lab traceability, paired with the trust and
              accountability of a local village entrepreneur.
            </p>
          </div>

          {/* Clean 2-tab switcher with sliding indicator pill */}
          <div
            ref={tabListRef}
            className="relative inline-flex p-1 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] self-start md:self-auto"
            role="tablist"
            aria-label="Phygital model audience"
          >
            <span
              aria-hidden="true"
              className="sliding-pill absolute top-1 bottom-1 left-0 rounded-md bg-[#1B4332] pointer-events-none"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                opacity: indicator.ready ? 1 : 0
              }}
            />

            {Object.values(MODEL_DATA).map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 active:scale-[0.98] whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <div
            role="tabpanel"
            className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] overflow-hidden"
          >
            <div key={activeTab} className="tab-panel-enter">
              <div className="px-6 py-4 border-b border-[#E5E7EB] bg-white">
                <p className="text-sm text-[#374151] leading-relaxed">
                  {current.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]">
                {current.steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.number}
                      className="p-6 sm:p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-5">
                          <span className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-white flex items-center justify-center text-[#1B4332]">
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="text-xs font-semibold tracking-[0.12em] text-[#6B7280] tabular-nums">
                            STEP {step.number}
                          </span>
                        </div>
                        <h3 className="text-[16px] font-semibold text-[#111827] leading-snug">
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">
                          {step.description}
                        </p>
                      </div>

                      {index < current.steps.length - 1 && (
                        <div className="mt-5 hidden md:flex items-center text-xs font-medium text-[#1B4332]">
                          <span className="text-[#9CA3AF]">Next step</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-1 text-[#1B4332]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="px-6 py-3.5 border-t border-[#E5E7EB] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4B5563]">
                <span>{current.footnote}</span>
                <a
                  href={activeTab === 'farmers' ? '#catalog' : '#verify-partner'}
                  className="font-medium text-[#1B4332] hover:underline underline-offset-2 shrink-0"
                >
                  {activeTab === 'farmers' ? 'Browse catalog →' : 'Apply for Kendra →'}
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
