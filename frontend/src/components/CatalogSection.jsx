import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Package,
  AlertCircle,
  RefreshCw,
  ArrowUpRight
} from 'lucide-react';
import { fetchProducts } from '../lib/api';
import ScrollReveal from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

// Canonical backend category keys (always sent unchanged to /api/products)
const CATEGORIES = ['All', 'Certified Seeds', 'Fertilizers', 'Crop Protection'];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export default function CatalogSection({ onReserveProduct, onVerifyCode }) {
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sliding active filter pill measurement (handles wrapped rows cleanly on mobile)
  const filterGroupRef = useRef(null);
  const pillRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false
  });

  const updatePill = useCallback(() => {
    const activeBtn = pillRefs.current[selectedCategory];
    if (!activeBtn) return;
    setPillStyle({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true
    });
  }, [selectedCategory]);

  useLayoutEffect(() => {
    updatePill();
  }, [updatePill, lang]);

  useEffect(() => {
    const container = filterGroupRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updatePill);
      return () => window.removeEventListener('resize', updatePill);
    }
    const ro = new ResizeObserver(updatePill);
    ro.observe(container);
    return () => ro.disconnect();
  }, [updatePill]);

  const loadProducts = async (category) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts(category);
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setError(err.message || t.catalog.errorFallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(selectedCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const getCategoryLabel = (cat) => t.catalog.categories[cat] || cat;
  const getSeasonLabel = (season) => t.catalog.seasons[season] || season;

  return (
    <section
      id="catalog"
      className="border-b border-[#E5E7EB] bg-[#FAF9F6] py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Sliding Filter Pills */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
              {t.catalog.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#111827]">
              {t.catalog.title}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
              {t.catalog.subtitle}
            </p>
          </div>

          <div
            ref={filterGroupRef}
            className="relative flex flex-wrap items-center gap-2"
            role="group"
            aria-label={t.catalog.filterAria}
          >
            {/* Sliding active forest-green pill */}
            <span
              aria-hidden="true"
              className="sliding-pill absolute top-0 left-0 rounded-full bg-[#1B4332] pointer-events-none"
              style={{
                width: `${pillStyle.width}px`,
                height: `${pillStyle.height}px`,
                transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`,
                opacity: pillStyle.ready ? 1 : 0
              }}
            />

            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  ref={(el) => {
                    pillRefs.current[category] = el;
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative z-10 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors duration-200 active:scale-[0.98] whitespace-nowrap ${
                    active
                      ? 'border-transparent text-white bg-transparent'
                      : 'bg-white border-[#E5E7EB] text-[#4B5563] hover:border-[#1B4332]/50 hover:text-[#111827]'
                  }`}
                >
                  {getCategoryLabel(category)}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Status meta line */}
        {!loading && !error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span>
              {t.catalog.showingPrefix}{' '}
              <strong className="font-semibold text-[#111827] tabular-nums">
                {products.length}
              </strong>{' '}
              {products.length === 1
                ? t.catalog.verifiedSingular
                : t.catalog.verifiedPlural}
              {selectedCategory !== 'All'
                ? ` ${t.catalog.inCategory} ${getCategoryLabel(selectedCategory)}`
                : ''}
            </span>
            <span className="hidden sm:inline">{t.catalog.clickBatchHint}</span>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 animate-pulse"
              >
                <div className="flex justify-between mb-4">
                  <div className="h-5 w-24 rounded-full bg-[#F3F4F6]" />
                  <div className="h-5 w-28 rounded-full bg-[#ECFDF3]" />
                </div>
                <div className="h-5 w-3/4 rounded bg-[#F3F4F6] mb-2" />
                <div className="h-4 w-full rounded bg-[#F3F4F6] mb-1.5" />
                <div className="h-4 w-2/3 rounded bg-[#F3F4F6] mb-6" />
                <div className="h-9 w-full rounded-lg bg-[#F3F4F6]" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center max-w-lg mx-auto">
            <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#111827]">
              {t.catalog.errorTitle}
            </h3>
            <p className="mt-1.5 text-sm text-[#4B5563]">{error}</p>
            <button
              type="button"
              onClick={() => loadProducts(selectedCategory)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#111827] hover:border-[#1B4332] active:scale-[0.98] transition-all duration-150"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.catalog.retry}
            </button>
          </div>
        )}

        {/* 3-Column Product Grid with smooth stagger + 2px hover lift */}
        {!loading && !error && products.length > 0 && (
          <div
            key={selectedCategory}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {products.map((product, index) => {
              const hasSavings = product.mrp && product.mrp > product.price;
              return (
                <article
                  key={product.id}
                  style={{ animationDelay: `${Math.min(index * 45, 270)}ms` }}
                  className="card-enter group rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#1B4332]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#374151]">
                        {getCategoryLabel(product.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D8F3DC] px-2.5 py-1 text-[11px] font-medium text-[#1B4332]">
                        <ShieldCheck className="w-3 h-3 shrink-0" />
                        <span>{t.catalog.qrVerified}</span>
                      </span>
                    </div>

                    <h3 className="text-[16px] font-semibold text-[#111827] leading-snug">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-xs font-medium text-[#6B7280] flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span>{product.unitSize}</span>
                      <span className="text-[#D1D5DB]">•</span>
                      <span>{getSeasonLabel(product.season)}</span>
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E7EB]">
                    <div className="flex items-end justify-between gap-3 mb-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.06em] text-[#6B7280]">
                          {t.catalog.transparentPrice}
                        </p>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-xl font-semibold text-[#111827] tabular-nums">
                            {formatINR(product.price)}
                          </span>
                          {hasSavings && (
                            <span className="text-xs text-[#6B7280] line-through tabular-nums">
                              {formatINR(product.mrp)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onVerifyCode(product.batchCode)}
                        title={t.catalog.verifyTitle}
                        className="text-right group/code shrink-0"
                      >
                        <span className="text-[10px] uppercase tracking-[0.06em] text-[#6B7280] block">
                          {t.catalog.batchLabel}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#1B4332] tabular-nums group-hover/code:underline underline-offset-2">
                          {product.batchCode}
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onReserveProduct(product)}
                      className="w-full inline-flex items-center justify-center rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150 ease-out"
                    >
                      {t.catalog.orderButton}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
