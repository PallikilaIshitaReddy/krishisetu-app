import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  MapPin,
  Minus,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Truck,
  Store
} from 'lucide-react';
import { createOrder, fetchKendras } from '../lib/api';

const FALLBACK_KENDRAS = [
  {
    id: 'kendra-sehore',
    name: 'Gramin Kendra — Sehore Mandi Road',
    district: 'Sehore, Madhya Pradesh',
    pickupWindow: 'Same-day by 5:00 PM'
  }
];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export default function ReserveModal({ product, onClose }) {
  const [kendras, setKendras] = useState(FALLBACK_KENDRAS);
  const [quantity, setQuantity] = useState(1);
  const [fulfillmentType, setFulfillmentType] = useState('Kendra Pickup');
  const [kendraId, setKendraId] = useState(FALLBACK_KENDRAS[0].id);
  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setFulfillmentType('Kendra Pickup');
    setFarmerName('');
    setPhone('');
    setVillage('');
    setError('');
    setReceipt(null);

    let active = true;
    fetchKendras()
      .then((data) => {
        if (!active || !Array.isArray(data.kendras) || data.kendras.length === 0) return;
        setKendras(data.kendras);
        setKendraId(data.kendras[0].id);
      })
      .catch(() => {
        // Fallback already set
      });

    return () => {
      active = false;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const total = product.price * quantity;
  const selectedKendra = kendras.find((k) => k.id === kendraId) || kendras[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await createOrder({
        productId: product.id,
        quantity,
        farmerName,
        phone,
        village,
        kendraId,
        fulfillmentType
      });
      setReceipt(data.order);
    } catch (err) {
      setError(err.message || 'Could not place reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="backdrop-enter fixed inset-0 bg-[#111827]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Drawer */}
      <div className="drawer-enter relative z-10 w-full max-w-md bg-white border-l border-[#E5E7EB] h-full flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1B4332]">
              Assisted Kendra Reservation
            </p>
            <h2
              id="reserve-drawer-title"
              className="text-base font-semibold text-[#111827] mt-0.5"
            >
              Order / Reserve Input
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-white flex items-center justify-center text-[#4B5563] hover:text-[#111827]"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {receipt ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#B7E4C7] bg-[#ECFDF3] p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-[#1B4332]">
                      Reservation Confirmed
                    </h3>
                    <p className="text-sm text-[#14532D] mt-1 leading-relaxed">
                      Show this reservation code at your selected Village Kendra. Pay
                      only after inspecting the sealed QR-verified pack.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] divide-y divide-[#E5E7EB]">
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Reservation ID</span>
                  <span className="font-semibold text-[#111827] tabular-nums">
                    {receipt.id}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Product</span>
                  <span className="font-medium text-[#111827] text-right">
                    {receipt.productName}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Verified Batch</span>
                  <span className="font-semibold text-[#1B4332] tabular-nums">
                    {receipt.batchCode}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Fulfillment</span>
                  <span className="font-medium text-[#111827]">
                    {receipt.fulfillmentType}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Kendra</span>
                  <span className="font-medium text-[#111827] text-right max-w-[210px]">
                    {receipt.kendraName}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">Quantity</span>
                  <span className="font-medium text-[#111827] tabular-nums">
                    {receipt.quantity} × {receipt.unitSize}
                  </span>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between bg-white rounded-b-xl">
                  <span className="text-sm font-medium text-[#111827]">
                    Payable on Pickup
                  </span>
                  <span className="text-lg font-semibold text-[#1B4332] tabular-nums">
                    {formatINR(receipt.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] transition-all duration-150 ease-out"
              >
                Done &amp; Return to Catalog
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Product Summary */}
              <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium text-[#6B7280]">
                      {product.category} · {product.unitSize}
                    </span>
                    <h3 className="text-[15px] font-semibold text-[#111827] mt-0.5">
                      {product.name}
                    </h3>
                  </div>
                  <span className="text-base font-semibold text-[#111827] tabular-nums shrink-0">
                    {formatINR(product.price)}
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#1B4332] font-medium tabular-nums">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Batch {product.batchCode}
                  </span>
                  <span className="text-[#6B7280]">
                    Kendra margin: <span className="tabular-nums font-medium text-[#374151]">{formatINR(product.commissionPerUnit)}/unit</span>
                  </span>
                </div>
              </div>

              {/* Fulfillment Toggle */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-2">
                  Fulfillment Option
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: 'Kendra Pickup', icon: Store },
                    { value: 'Doorstep Delivery', icon: Truck }
                  ].map(({ value, icon: Icon }) => {
                    const active = fulfillmentType === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setFulfillmentType(value)}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#1B4332] bg-[#D8F3DC]/50 text-[#1B4332]'
                            : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#9CA3AF]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Village Kendra Selection */}
              <div>
                <label
                  htmlFor="kendra-select"
                  className="block text-xs font-semibold text-[#374151] mb-1.5"
                >
                  Select Village Kendra
                </label>
                <div className="relative">
                  <select
                    id="kendra-select"
                    value={kendraId}
                    onChange={(e) => setKendraId(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1B4332]"
                  >
                    {kendras.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedKendra && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B7280]">
                    <MapPin className="w-3 h-3 text-[#1B4332]" />
                    {selectedKendra.district} · {selectedKendra.pickupWindow}
                  </p>
                )}
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#374151]">Quantity</p>
                  <p className="text-[11px] text-[#6B7280]">{product.unitSize} per unit</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-md border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#111827] hover:border-[#1B4332]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold tabular-nums text-[#111827]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                    className="w-8 h-8 rounded-md border border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-center text-[#111827] hover:border-[#1B4332]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Farmer Contact Fields */}
              <div className="space-y-3.5 pt-1">
                <div>
                  <label
                    htmlFor="order-farmer-name"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    Farmer / Buyer Name
                  </label>
                  <input
                    id="order-farmer-name"
                    type="text"
                    required
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar Patidar"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 98260 54321"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-village"
                    className="block text-xs font-semibold text-[#374151] mb-1.5"
                  >
                    Village / District
                  </label>
                  <input
                    id="order-village"
                    type="text"
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Dhamanda, Sehore"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#991B1B]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Total Summary */}
              <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#4B5563]">Estimated Total</p>
                  <p className="text-[11px] text-[#6B7280]">No online payment required now</p>
                </div>
                <span className="text-xl font-semibold text-[#1B4332] tabular-nums">
                  {formatINR(total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-3 text-sm font-medium text-white hover:bg-[#143326] active:scale-[0.98] disabled:opacity-60 transition-all duration-150 ease-out"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Confirming reservation...' : 'Confirm Kendra Reservation'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
