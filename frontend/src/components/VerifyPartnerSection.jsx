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

const SAMPLE_CODES = ['KS-SEED-2026', 'KS-FERT-884', 'KS-CROP-412', 'KS-SEED-309'];
const ROLES = ['Farmer', 'Village Micro-Franchise Applicant'];

function formatDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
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

  const runVerification = async (codeToCheck) => {
    const cleaned = String(codeToCheck || '').trim();
    if (!cleaned) {
      setVerifyError('Enter a printed KrishiSetu batch code to verify.');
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
        setVerifyError(
          err.message || 'Could not reach verification server. Please try again.'
        );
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
      setFormError(err.message || 'Submission failed. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="verify-partner"
      className="border-b border-[#E5E7EB] bg-white py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
            Verify &amp; Partner
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#111827]">
            Check Batch Authenticity or Join the Network
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
            Verify any pack before opening its seal, or register as a farmer or local
            Village Micro-Franchise partner.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* LEFT COLUMN: Live Batch Authenticity Verifier */}
          <ScrollReveal delay={60}>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-white flex items-center justify-center text-[#1B4332]">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#111827]">
                    Live Batch Authenticity Verifier
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Queries live lab registry via{' '}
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
                    placeholder="Enter batch code (e.g. KS-SEED-2026)"
                    aria-label="Batch code"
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
                  Verify
                </button>
              </form>

              {/* Sample Clickable Chips */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#6B7280]">Try sample:</span>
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
                    <span>Checking manufacturer &amp; lab certification registry...</span>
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
                          <span>{verifyResult.batch.labTestStatus}</span>
                        </span>
                        <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
                          {verifyResult.batch.batchCode}
                        </span>
                      </div>

                      <div className="p-5 space-y-4">
                        <div>
                          <p className="text-xs text-[#6B7280]">
                            {verifyResult.batch.category}
                          </p>
                          <h4 className="text-base font-semibold text-[#111827] mt-0.5">
                            {verifyResult.batch.productName}
                          </h4>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-[#E5E7EB] text-sm">
                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Building2 className="w-3.5 h-3.5" />
                              Manufacturer
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827]">
                              {verifyResult.batch.manufacturer}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <FlaskConical className="w-3.5 h-3.5" />
                              Lab Report ID
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">
                              {verifyResult.batch.labReportId}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Calendar className="w-3.5 h-3.5" />
                              Tested On
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">
                              {formatDate(verifyResult.batch.testedDate)}
                            </dd>
                          </div>

                          <div>
                            <dt className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                              <Calendar className="w-3.5 h-3.5" />
                              Valid / Expiry Date
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#1B4332] tabular-nums">
                              {formatDate(verifyResult.batch.expiryDate)}
                            </dd>
                          </div>
                        </dl>

                        <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#374151] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span>{verifyResult.batch.puritySpec}</span>
                          <span className="text-[#6B7280] tabular-nums shrink-0">
                            Verified scans: {verifyResult.batch.verifiedScans}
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
                        {verifyResult.expired ? 'Batch Expired' : 'Unverified Batch Code'}
                        {verifyResult.batchCode ? (
                          <span className="ml-2 font-mono text-xs tabular-nums">
                            ({verifyResult.batchCode})
                          </span>
                        ) : null}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#78350F]">
                        {verifyResult.message ||
                          'This batch did not pass active authenticity checks. Avoid purchasing unverified packs.'}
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
                <div className="w-10 h-10 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#1B4332]">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#111827]">
                    Farmer &amp; Micro-Franchise Onboarding
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Saved securely to backend via{' '}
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
                        Submission Received
                      </h4>
                      <p className="mt-1 text-sm text-[#14532D] leading-relaxed">
                        {confirmation.message}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#B7E4C7] bg-white px-4 py-3 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Reference ID</span>
                      <span className="font-semibold text-[#111827] tabular-nums">
                        {confirmation.inquiry?.id}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Name</span>
                      <span className="font-medium text-[#111827]">
                        {confirmation.inquiry?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Role</span>
                      <span className="font-medium text-[#1B4332]">
                        {confirmation.inquiry?.role}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Location</span>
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
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  {/* Role selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[#374151] mb-2">
                      I am registering as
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
                              {item === 'Village Micro-Franchise Applicant'
                                ? 'Micro-Franchise Applicant'
                                : 'Farmer'}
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
                      Full Name
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sunita Devi Sharma"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-xs font-semibold text-[#374151] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 98260 11223"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] tabular-nums transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-location"
                      className="block text-xs font-semibold text-[#374151] mb-1.5"
                    >
                      Village / District
                    </label>
                    <input
                      id="inquiry-location"
                      type="text"
                      required
                      value={villageDistrict}
                      onChange={(e) => setVillageDistrict(e.target.value)}
                      placeholder="e.g. Ashta, Sehore (MP)"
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
                      ? 'Submit Franchise Application'
                      : 'Register as Farmer'}
                  </button>

                  <p className="text-[11px] text-[#6B7280] text-center">
                    No registration fee · Local district coordinator callback within 24 hours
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
