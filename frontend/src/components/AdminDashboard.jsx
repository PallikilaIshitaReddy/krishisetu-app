import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
  Users,
  XCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { BrandMark } from './Navbar';
import {
  adminLogin,
  fetchAdminDashboard,
  updateInquiryStatus,
  updateOrderStatus
} from '../lib/api';

const SESSION_KEY = 'krishisetu_admin_pw';

const INQUIRY_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];
const ORDER_FILTERS = ['All', 'Pending', 'Confirmed', 'Dispatched', 'Completed'];

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
    Approved: 'bg-[#D8F3DC] border-[#B7E4C7] text-[#1B4332]',
    Rejected: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
    Confirmed: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]',
    Dispatched: 'bg-[#D8F3DC] border-[#B7E4C7] text-[#1B4332]',
    Completed: 'bg-[#1B4332] border-[#1B4332] text-white'
  };
  const cls = styles[status] || styles.Pending;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${cls}`}
    >
      {status || 'Pending'}
    </span>
  );
}

function readStoredPassword() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredPassword(pw) {
  try {
    if (pw) {
      window.sessionStorage.setItem(SESSION_KEY, pw);
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export default function AdminDashboard({ onNavigateHome }) {
  const [adminPassword, setAdminPassword] = useState(readStoredPassword);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [dashboard, setDashboard] = useState({
    summary: {
      totalInquiries: 0,
      pendingFranchises: 0,
      totalOrders: 0,
      pendingOrders: 0
    },
    inquiries: [],
    orders: []
  });
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [actionBusyId, setActionBusyId] = useState('');
  const [toast, setToast] = useState('');

  const [activeTab, setActiveTab] = useState('leads');
  const [leadFilter, setLeadFilter] = useState('All');
  const [orderFilter, setOrderFilter] = useState('All');

  // Sliding pill for Leads / Orders tab switcher
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const [tabPill, setTabPill] = useState({ left: 0, width: 0, ready: false });

  const updateTabPill = useCallback(() => {
    const activeBtn = tabRefs.current[activeTab];
    if (!activeBtn) return;
    setTabPill({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    if (!adminPassword) return;
    updateTabPill();
  }, [adminPassword, updateTabPill, dashboard.inquiries.length, dashboard.orders.length]);

  useEffect(() => {
    if (!adminPassword) return undefined;
    const el = tabListRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateTabPill);
      return () => window.removeEventListener('resize', updateTabPill);
    }
    const ro = new ResizeObserver(updateTabPill);
    ro.observe(el);
    return () => ro.disconnect();
  }, [adminPassword, updateTabPill]);

  const showNotice = (msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const handleLogout = useCallback(() => {
    writeStoredPassword('');
    setAdminPassword('');
    setPasswordInput('');
    setDataError('');
    setToast('');
  }, []);

  const loadDashboard = useCallback(
    async (pw) => {
      if (!pw) return;
      setDataLoading(true);
      setDataError('');
      try {
        const res = await fetchAdminDashboard(pw);
        setDashboard({
          summary: res.summary || {
            totalInquiries: 0,
            pendingFranchises: 0,
            totalOrders: 0,
            pendingOrders: 0
          },
          inquiries: Array.isArray(res.inquiries) ? res.inquiries : [],
          orders: Array.isArray(res.orders) ? res.orders : []
        });
      } catch (err) {
        if (err.status === 401) {
          writeStoredPassword('');
          setAdminPassword('');
          setAuthError('Session expired or password changed. Please sign in again.');
        } else {
          setDataError(err.message || 'Could not load dashboard data.');
        }
      } finally {
        setDataLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (adminPassword) {
      loadDashboard(adminPassword);
    }
  }, [adminPassword, loadDashboard]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleaned = passwordInput.trim();
    if (!cleaned) {
      setAuthError('Please enter the admin password.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      await adminLogin(cleaned);
      writeStoredPassword(cleaned);
      setAdminPassword(cleaned);
      setPasswordInput('');
    } catch (err) {
      setAuthError(
        err.status === 401
          ? 'Incorrect password. Please try again.'
          : err.message || 'Unable to verify password right now.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleInquiryStatus = async (id, nextStatus) => {
    setActionBusyId(`${id}-${nextStatus}`);
    setDataError('');
    try {
      const { inquiry } = await updateInquiryStatus(id, nextStatus, adminPassword);
      setDashboard((prev) => {
        const updated = prev.inquiries.map((item) =>
          item.id === id ? { ...item, ...inquiry } : item
        );
        const pendingFranchises = updated.filter(
          (i) => i.role === 'Village Micro-Franchise Applicant' && i.status === 'Pending'
        ).length;
        return {
          ...prev,
          inquiries: updated,
          summary: {
            ...prev.summary,
            totalInquiries: updated.length,
            pendingFranchises
          }
        };
      });
      showNotice(`Lead ${id} marked ${nextStatus}.`);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        setAuthError('Session expired. Please sign in again.');
      } else {
        setDataError(err.message || 'Failed to update lead status.');
      }
    } finally {
      setActionBusyId('');
    }
  };

  const handleOrderStatus = async (id, nextStatus) => {
    setActionBusyId(`${id}-${nextStatus}`);
    setDataError('');
    try {
      const { order } = await updateOrderStatus(id, nextStatus, adminPassword);
      setDashboard((prev) => {
        const updated = prev.orders.map((item) =>
          item.id === id ? { ...item, ...order } : item
        );
        const pendingOrders = updated.filter((o) => o.status === 'Pending').length;
        return {
          ...prev,
          orders: updated,
          summary: {
            ...prev.summary,
            totalOrders: updated.length,
            pendingOrders
          }
        };
      });
      showNotice(`Order ${id} marked ${nextStatus}.`);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        setAuthError('Session expired. Please sign in again.');
      } else {
        setDataError(err.message || 'Failed to update order status.');
      }
    } finally {
      setActionBusyId('');
    }
  };

  const goHome = (e) => {
    e.preventDefault();
    if (onNavigateHome) {
      onNavigateHome();
    } else {
      window.location.href = '/';
    }
  };

  // Password Gate Screen
  if (!adminPassword) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#111827] flex flex-col">
        <header className="border-b border-[#E5E7EB] bg-[#FAF9F6]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <a
              href="/"
              onClick={goHome}
              className="flex items-center gap-2.5 text-[#111827]"
            >
              <BrandMark />
              <div className="leading-none">
                <span className="text-[16px] font-semibold tracking-tight block">
                  KrishiSetu Admin
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#6B7280] block mt-0.5">
                  Operations Console
                </span>
              </div>
            </a>
            <a
              href="/"
              onClick={goHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Site
            </a>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="verifier-reveal w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-7 sm:p-8">
            <div className="w-11 h-11 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#1B4332] mb-5">
              <Lock className="w-5 h-5" />
            </div>

            <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#111827]">
              Sign in to Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">
              Manage incoming micro-franchise applications, farmer leads, and Village
              Kendra orders.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-[#374151] mb-1.5"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter operations password"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] focus:bg-white pl-3.5 pr-10 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#991B1B]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] disabled:opacity-60 transition-all duration-150"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                {authLoading ? 'Verifying...' : 'Access Dashboard'}
              </button>
            </form>

            <p className="mt-5 text-[11px] text-[#6B7280] text-center">
              Protected via server-side <code className="tabular-nums">ADMIN_PASSWORD</code> verification.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const filteredInquiries = dashboard.inquiries.filter((item) =>
    leadFilter === 'All' ? true : item.status === leadFilter
  );

  const filteredOrders = dashboard.orders.filter((item) =>
    orderFilter === 'All' ? true : item.status === orderFilter
  );

  const kpiCards = [
    {
      label: 'Total Leads',
      value: dashboard.summary.totalInquiries,
      icon: Users,
      accent: 'text-[#111827]',
      hint: 'Farmers & franchise leads'
    },
    {
      label: 'Pending Franchise Applications',
      value: dashboard.summary.pendingFranchises,
      icon: Store,
      accent: 'text-[#1B4332]',
      hint: 'Awaiting review'
    },
    {
      label: 'Total Orders',
      value: dashboard.summary.totalOrders,
      icon: Package,
      accent: 'text-[#111827]',
      hint: 'All Kendra reservations'
    },
    {
      label: 'Pending Orders',
      value: dashboard.summary.pendingOrders,
      icon: Clock,
      accent: 'text-[#92400E]',
      hint: 'Needs confirmation'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark />
            <div className="leading-none truncate">
              <span className="text-[16px] font-semibold tracking-tight block">
                KrishiSetu Admin
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#6B7280] block mt-0.5">
                Leads &amp; Orders Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => loadDashboard(adminPassword)}
              disabled={dataLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#111827] hover:border-[#1B4332] active:scale-[0.98] disabled:opacity-60 transition-all duration-150"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <a
              href="/"
              onClick={goHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#4B5563] hover:text-[#111827] hover:border-[#D1D5DB] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Site</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Notifications */}
        {toast && (
          <div className="verifier-reveal rounded-lg border border-[#B7E4C7] bg-[#ECFDF3] px-4 py-2.5 flex items-center gap-2 text-sm font-medium text-[#1B4332]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {dataError && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 flex items-start justify-between gap-3 text-sm text-[#991B1B]">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{dataError}</span>
            </div>
            <button
              type="button"
              onClick={() => loadDashboard(adminPassword)}
              className="text-xs font-semibold underline underline-offset-2 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* 4 KPI Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#1B4332]/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-medium text-[#6B7280] leading-snug">
                    {card.label}
                  </p>
                  <span className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#1B4332] shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <p className={`mt-3 text-3xl font-semibold tabular-nums ${card.accent}`}>
                  {dataLoading && !dashboard.inquiries.length && !dashboard.orders.length
                    ? '—'
                    : card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#6B7280]">{card.hint}</p>
              </div>
            );
          })}
        </section>

        {/* Tabs + Filters + Responsive Table */}
        <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#FAF9F6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Sliding Tab Switcher */}
            <div
              ref={tabListRef}
              className="relative inline-flex p-1 rounded-lg border border-[#E5E7EB] bg-white self-start"
              role="tablist"
              aria-label="Admin dashboard sections"
            >
              <span
                aria-hidden="true"
                className="sliding-pill absolute top-1 bottom-1 left-0 rounded-md bg-[#1B4332] pointer-events-none"
                style={{
                  width: `${tabPill.width}px`,
                  transform: `translate3d(${tabPill.left}px, 0, 0)`,
                  opacity: tabPill.ready ? 1 : 0
                }}
              />

              {[
                {
                  id: 'leads',
                  label: 'Franchise & Farmer Leads',
                  count: dashboard.inquiries.length
                },
                {
                  id: 'orders',
                  label: 'Kendra Orders',
                  count: dashboard.orders.length
                }
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative z-10 inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#F3F4F6] text-[#4B5563]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(activeTab === 'leads' ? INQUIRY_FILTERS : ORDER_FILTERS).map((status) => {
                const currentFilter = activeTab === 'leads' ? leadFilter : orderFilter;
                const active = currentFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() =>
                      activeTab === 'leads'
                        ? setLeadFilter(status)
                        : setOrderFilter(status)
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                      active
                        ? 'border-[#1B4332] bg-[#D8F3DC] text-[#1B4332]'
                        : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#1B4332]/40'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Leads Table */}
          {activeTab === 'leads' && (
            <div key="leads-panel" className="tab-panel-enter overflow-x-auto">
              {filteredInquiries.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <Users className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2.5" />
                  <p className="text-sm font-medium text-[#111827]">
                    No leads found
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {leadFilter === 'All'
                      ? 'Incoming farmer and micro-franchise applications will appear here.'
                      : `No leads currently match the "${leadFilter}" status.`}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">
                      <th className="py-3 px-5">Applicant / ID</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Village / District</th>
                      <th className="py-3 px-4">Submitted</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-sm">
                    {filteredInquiries.map((lead) => {
                      const isFranchise =
                        lead.role === 'Village Micro-Franchise Applicant';
                      const approving = actionBusyId === `${lead.id}-Approved`;
                      const rejecting = actionBusyId === `${lead.id}-Rejected`;
                      return (
                        <tr
                          key={lead.id}
                          className="hover:bg-[#FAF9F6]/70 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#111827]">{lead.name}</p>
                            <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                              {lead.id}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                                isFranchise
                                  ? 'border-[#B7E4C7] bg-[#ECFDF3] text-[#1B4332]'
                                  : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#374151]'
                              }`}
                            >
                              {isFranchise ? 'Micro-Franchise' : 'Farmer'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">
                            {lead.phone}
                          </td>
                          <td className="py-3.5 px-4 text-[#374151]">
                            {lead.villageDistrict}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#6B7280] tabular-nums whitespace-nowrap">
                            {formatDateTime(lead.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={lead.status} />
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={lead.status === 'Approved' || Boolean(actionBusyId)}
                                onClick={() => handleInquiryStatus(lead.id, 'Approved')}
                                className="inline-flex items-center gap-1 rounded-md border border-[#1B4332] bg-[#1B4332] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#143326] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97] transition-all"
                              >
                                {approving ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3 h-3" />
                                )}
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={lead.status === 'Rejected' || Boolean(actionBusyId)}
                                onClick={() => handleInquiryStatus(lead.id, 'Rejected')}
                                className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:border-[#FECACA] hover:bg-[#FEF2F2] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97] transition-all"
                              >
                                {rejecting ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Orders Table */}
          {activeTab === 'orders' && (
            <div key="orders-panel" className="tab-panel-enter overflow-x-auto">
              {filteredOrders.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <Package className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2.5" />
                  <p className="text-sm font-medium text-[#111827]">
                    No orders found
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {orderFilter === 'All'
                      ? 'Customer reservations placed through the catalog will appear here.'
                      : `No orders currently match the "${orderFilter}" status.`}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">
                      <th className="py-3 px-5">Customer / ID</th>
                      <th className="py-3 px-4">Product &amp; Qty</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Village / District</th>
                      <th className="py-3 px-4">Mode</th>
                      <th className="py-3 px-4">Placed</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-sm">
                    {filteredOrders.map((order) => {
                      const confirming = actionBusyId === `${order.id}-Confirmed`;
                      const dispatching = actionBusyId === `${order.id}-Dispatched`;
                      const completing = actionBusyId === `${order.id}-Completed`;
                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-[#FAF9F6]/70 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#111827]">
                              {order.farmerName}
                            </p>
                            <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                              {order.id}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#111827]">
                              {order.productName}
                            </p>
                            <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                              Qty: {order.quantity}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">
                            {order.phone}
                          </td>
                          <td className="py-3.5 px-4 text-[#374151]">
                            {order.village}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#374151] whitespace-nowrap">
                              {order.fulfillmentType === 'Doorstep Delivery' ? (
                                <Truck className="w-3.5 h-3.5 text-[#1B4332]" />
                              ) : (
                                <Store className="w-3.5 h-3.5 text-[#1B4332]" />
                              )}
                              {order.fulfillmentType}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#6B7280] tabular-nums whitespace-nowrap">
                            {formatDateTime(order.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              {order.status === 'Pending' && (
                                <button
                                  type="button"
                                  disabled={Boolean(actionBusyId)}
                                  onClick={() => handleOrderStatus(order.id, 'Confirmed')}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#1B4332] bg-[#1B4332] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#143326] disabled:opacity-40 active:scale-[0.97] transition-all whitespace-nowrap"
                                >
                                  {confirming ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="w-3 h-3" />
                                  )}
                                  Confirm
                                </button>
                              )}
                              {(order.status === 'Pending' ||
                                order.status === 'Confirmed') && (
                                <button
                                  type="button"
                                  disabled={Boolean(actionBusyId)}
                                  onClick={() =>
                                    handleOrderStatus(order.id, 'Dispatched')
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-[#B7E4C7] bg-[#ECFDF3] px-2.5 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#D8F3DC] disabled:opacity-40 active:scale-[0.97] transition-all whitespace-nowrap"
                                >
                                  {dispatching ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Truck className="w-3 h-3" />
                                  )}
                                  Mark Dispatched
                                </button>
                              )}
                              {order.status === 'Dispatched' && (
                                <button
                                  type="button"
                                  disabled={Boolean(actionBusyId)}
                                  onClick={() => handleOrderStatus(order.id, 'Completed')}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#1B4332] bg-[#1B4332] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#143326] disabled:opacity-40 active:scale-[0.97] transition-all whitespace-nowrap"
                                >
                                  {completing ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="w-3 h-3" />
                                  )}
                                  Complete
                                </button>
                              )}
                              {order.status === 'Completed' && (
                                <span className="text-xs text-[#6B7280] font-medium">
                                  Done
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
