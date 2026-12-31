import React, { useEffect, useState } from 'react';
import {
  QrCode,
  ShieldCheck,
  ShieldAlert,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  Calendar,
  Building2,
  UserCheck
} from 'lucide-react';
import { submitInquiry, verifyBatchCode } from '../lib/api';
import ScrollReveal from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

const SAMPLE_CODES = ['KS-SEED-2026', 'KS-FERT-884', 'KS-CROP-412', 'KS-SEED-309'];
// Canonical backend role values (always sent unchanged to POST /api/inquiries)
const ROLES = ['Farmer', 'Village Micro-Franchise Applicant'];

function formatDate(isoDate, lang) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export default function VerifyPartnerSection({
  prefilledBatchCode,
  onClearPrefilledBatch,
  preferredRole,
  roleSignal
}) {
  const { lang, t } = useLanguage();

  // Verifier state
  const [batchInput, setBatchInput] = useState('KS-SEED-2026');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [verifySeq, setVerifySeq] = useState(0);

  // Onboarding form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [villageDistrict, setVillageDistrict] = useState('');
  const [role, setRole] = useState(preferredRole || ROLES[1]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const getCategoryLabel = (cat) => t.catalog.categories[cat] || cat;
  const getRoleLabel = (r) =>
    r === 'Village Micro-Franchise Applicant'
      ? t.verifyPartner.roleFranchise
      : t.verifyPartner.roleFarmer;

  const getLabStatusLabel = (status) => {
    if (lang === 'hi' && status && status.toLowerCase().includes('passed')) {
      return 'जांच पास — प्रमाणित असली';
    }
    return status;
  };

  const runVerification = async (codeToCheck) => {
    const cleaned = String(codeToCheck || '').trim();
    if (!cleaned) {
      setVerifyError(t.verifyPartner.emptyCodeError);
      setVerifyResult(null);
      return;
    }

    setVerifying(true);
    setVerifyError('');
    setVerifyResult(null);

    try {
      const data = await verifyBatchCode(cleaned);
      setVerifyResult(data);
      setVerifySeq((n) => n + 1);
    } catch (err) {
      if (err.status === 404 && err.payload) {
        setVerifyResult(err.payload);
        setVerifySeq((n) => n + 1);
      } else {
        setVerifyError(err.message || t.verifyPartner.networkError);
      }
    } finally {
      setVerifying(false);
    }
  };

  // Pre-verify default sample once on mount for immediate live proof
  useEffect(() => {
    runVerification('KS-SEED-2026');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to batch code clicked from catalog or hero
  useEffect(() => {
    if (!prefilledBatchCode) return;
    setBatchInput(prefilledBatchCode);
    runVerification(prefilledBatchCode);
    onClearPrefilledBatch?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledBatchCode]);

  // React to "Apply as Franchise" / "Become a Village Entrepreneur" CTAs
  useEffect(() => {
    if (!preferredRole) return;
    setRole(preferredRole);
    setConfirmation(null);
  }, [preferredRole, roleSignal]);

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    runVerification(batchInput);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const data = await submitInquiry({
        name,
        phone,
        villageDistrict,
        role
      });
      setConfirmation(data);
      setName('');
      setPhone('');
      setVillageDistrict('');
    } catch (err) {
      setFormError(err.message || t.verifyPartner.formErrorFallback);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmationMessage = confirmation
    ? confirmation.inquiry?.role === 'Village Micro-Franchise Applicant'
      ? t.verifyPartner.successFranchise
      : t.verifyPartner.successFarmer
    : '';

  return (
    <section
      id="verify-partner"
      className="border-b border-[#E5E7EB] bg-white py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
            {t.verifyPartner.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#111827]">
            {t.verifyPartner.title}
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
            {t.verifyPartner.subtitle}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* LEFT COLUMN: Live Batch Authenticity Verifier */}
          <ScrollReveal delay={60}>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-white flex items-center justify-center text-[#1B4332] shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#111827]">
                    {t.verifyPartner.verifierTitle}
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    {t.verifyPartner.verifierSubtitlePrefix}{' '}
                    <code className="tabular-nums text-[#374151]">
                      GET /api/verify/:code
                    </code>
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifySubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={batchInput}
                    onChange={(e) => setBatchInput(e.target.value.toUpperCase())}
                    placeholder={t.verifyPartner.inputPlaceholder}
                    aria-label={t.verifyPartner.inputAria}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-3.5 py-2.5 text-sm font-medium text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-normal tabular-nums uppercase transition-colors focus:border-[#1B4332]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={verifying}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] disabled:opacity-60 transition-all duration-150 ease-out shrink-0"
                >
                  {verifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  {t.verifyPartner.verifyBtn}
                </button>
              </form>

              {/* Sample Clickable Chips */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#6B7280]">
                  {t.verifyPartner.trySample}
                </span>
                {SAMPLE_CODES.map((code) => {
                  const isSelected = batchInput.trim().toUpperCase() === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setBatchInput(code);
                        runVerification(code);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-all duration-150 active:scale-[0.97] ${
                        isSelected
                          ? 'border-[#1B4332] bg-[#D8F3DC] text-[#1B4332]'
                          : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#1B4332]/50'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>

              {/* Result Area */}
              <div className="mt-6 min-h-[104px]">
                {verifying && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-[#E5E7EB] bg-white p-6 flex items-center gap-3 text-sm text-[#4B5563]"
                  >
                    <Loader2 className="w-4 h-4 animate-spin text-[#1B4332] shrink-0" />
                    <span>{t.verifyPartner.loadingText}</span>
                  </div>
                )}

                {!verifying && verifyError && (
                  <div className="verifier-reveal rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 flex items-start gap-2.5 text-sm text-[#991B1B]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{verifyError}</span>
                  </div>
                )}

                {!verifying &&
                  verifyResult &&
                  verifyResult.verified &&
                  verifyResult.batch && (
                    <div
                      key={`${verifyResult.batch.batchCode}-${verifySeq}`}
                      className="verifier-reveal rounded-xl border border-[#B7E4C7] bg-white overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-[#ECFDF3] border-b border-[#B7E4C7] flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1B4332]">
                          <span
                            aria-hidden="true"
                            className="status-pulse-dot w-2 h-2 rounded-full bg-[#1B4332] shrink-0"
                          />
                          <span>{getLabStatusLabel(verifyResult.batch.labTestStatus)}</span>
                        </span>
                        <span className="text-xs font-semibold text-[#1B4332] tabular-nums shrink-0">
                          {verifyResult.batch.batchCode}
                        </span>
                      </div>

                      <div className="p-5 space-y-4">
                        <div>
                          <p className="text-xs text-[#6B7280]">
                            {getCategoryLabel(verifyResult.batch.category)}
                          </p>
                          <h4 className="text-base font-semibold text-[#111827] mt-0.5">
                            {verifyResult.batch.productName}
                          </h4>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-[#E5E7EB] text-sm">
                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Building2 className="w-3.5 h-3.5 shrink-0" />
                              {t.verifyPartner.manufacturer}
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827]">
                              {verifyResult.batch.manufacturer}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                              {t.verifyPartner.labReportId}
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">
                              {verifyResult.batch.labReportId}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              {t.verifyPartner.testedOn}
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">
                              {formatDate(verifyResult.batch.testedDate, lang)}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              {t.verifyPartner.expiryDate}
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#1B4332] tabular-nums">
                              {formatDate(verifyResult.batch.expiryDate, lang)}
                            </dd>
                          </div>
                        </dl>

                        <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#374151] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span>{verifyResult.batch.puritySpec}</span>
                          <span className="text-[#6B7280] tabular-nums shrink-0">
                            {t.verifyPartner.verifiedScans}:{' '}
                            {verifyResult.batch.verifiedScans}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                {!verifying && verifyResult && !verifyResult.verified && (
                  <div
                    key={`unverified-${verifyResult.batchCode || 'x'}-${verifySeq}`}
                    className="verifier-reveal rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 flex items-start gap-3"
                  >
                    <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-[#92400E]">
                        {verifyResult.expired
                          ? t.verifyPartner.expiredTitle
                          : t.verifyPartner.unverifiedTitle}
                        {verifyResult.batchCode ? (
                          <span className="ml-2 font-mono text-xs tabular-nums">
                            ({verifyResult.batchCode})
                          </span>
                        ) : null}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#78350F]">
                        {lang === 'hi'
                          ? t.verifyPartner.unverifiedFallback
                          : verifyResult.message || t.verifyPartner.unverifiedFallback}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollReveal>

          {/* RIGHT COLUMN: Minimal Onboarding Form */}
          <ScrollReveal delay={120}>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#1B4332] shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#111827]">
                    {t.verifyPartner.formTitle}
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    {t.verifyPartner.formSubtitlePrefix}{' '}
                    <code className="tabular-nums text-[#374151]">
                      POST /api/inquiries
                    </code>
                  </p>
                </div>
              </div>

              {confirmation ? (
                <div className="verifier-reveal rounded-xl border border-[#B7E4C7] bg-[#ECFDF3] p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-base font-semibold text-[#1B4332]">
                        {t.verifyPartner.submissionReceived}
                      </h4>
                      <p className="mt-1 text-sm text-[#14532D] leading-relaxed">
                        {confirmationMessage}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#B7E4C7] bg-white px-4 py-3 text-xs space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#6B7280]">
                        {t.verifyPartner.referenceId}
                      </span>
                      <span className="font-semibold text-[#111827] tabular-nums">
                        {confirmation.inquiry?.id}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#6B7280]">{t.verifyPartner.nameLabel}</span>
                      <span className="font-medium text-[#111827]">
                        {confirmation.inquiry?.name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#6B7280]">{t.verifyPartner.roleLabel}</span>
                      <span className="font-medium text-[#1B4332]">
                        {getRoleLabel(confirmation.inquiry?.role)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#6B7280]">
                        {t.verifyPartner.locationLabel}
                      </span>
                      <span className="font-medium text-[#111827]">
                        {confirmation.inquiry?.villageDistrict}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="inline-flex items-center justify-center rounded-lg border border-[#1B4332]/25 bg-white px-4 py-2 text-xs font-medium text-[#1B4332] hover:border-[#1B4332] active:scale-[0.98] transition-all duration-150"
                  >
                    {t.verifyPartner.submitAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  {/* Role selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[#374151] mb-2">
                      {t.verifyPartner.registeringAs}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ROLES.map((item) => {
                        const active = role === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setRole(item)}
                            className={`text-left rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-all duration-150 active:scale-[0.98] ${
                              active
                                ? 'border-[#1B4332] bg-[#D8F3DC]/60 text-[#1B4332]'
                                : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#4B5563] hover:border-[#9CA3AF]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                                  active ? 'bg-[#1B4332]' : 'bg-[#D1D5DB]'
                                }`}
                              />
                              <span>{getRoleLabel(item)}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-xs font-semibold text-[#374151] mb-1.5"
                    >
                      {t.verifyPartner.nameLabel}
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.verifyPartner.fullNamePlaceholder}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-xs font-semibold text-[#374151] mb-1.5"
                    >
                      {t.verifyPartner.phoneLabel}
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.verifyPartner.phonePlaceholder}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] tabular-nums transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-location"
                      className="block text-xs font-semibold text-[#374151] mb-1.5"
                    >
                      {t.verifyPartner.villageDistrictLabel}
                    </label>
                    <input
                      id="inquiry-location"
                      type="text"
                      required
                      value={villageDistrict}
                      onChange={(e) => setVillageDistrict(e.target.value)}
                      placeholder={t.verifyPartner.villageDistrictPlaceholder}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#991B1B]">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-3 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] disabled:opacity-60 transition-all duration-150 ease-out mt-1"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {role === 'Village Micro-Franchise Applicant'
                      ? t.verifyPartner.submitFranchise
                      : t.verifyPartner.submitFarmer}
                  </button>

                  <p className="text-[11px] text-[#6B7280] text-center">
                    {t.verifyPartner.formFootnote}
                  </p>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
