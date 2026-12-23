import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
} from '@vis.gl/react-google-maps';
import {
  CheckCircle2,
  MessageSquare,
  Navigation,
  Phone,
  Printer,
  Send,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import type { StoreOrder } from '../types';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { fmtDateTime } from '../data/seed';
import { getCityCenter } from '../data/geo';

interface OrderTrackingModalProps {
  order: StoreOrder | null;
  currency: CurrencyCode;
  onClose: () => void;
}

const STEPS = [
  { id: 'placed', label: 'Order Placed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out_for_delivery', label: 'On the Way' },
  { id: 'delivered', label: 'Delivered' },
] as const;

export function OrderTrackingModal({
  order,
  currency,
  onClose,
}: OrderTrackingModalProps) {
  const [progress, setProgress] = useState(0.32);
  const [etaMinutes, setEtaMinutes] = useState(24);
  const [messages, setMessages] = useState<{ from: 'courier' | 'me'; text: string }[]>([
    { from: 'courier', text: 'Salam! I picked up your humidity-sealed order and am heading your way.' },
  ]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!order) return;
    setProgress(order.status === 'delivered' ? 1 : order.status === 'out_for_delivery' ? 0.62 : 0.25);
    setEtaMinutes(order.status === 'delivered' ? 0 : order.status === 'out_for_delivery' ? 14 : 28);
    if (order.status !== 'out_for_delivery') return;
    const t = setInterval(() => {
      setProgress((p) => (p >= 0.94 ? 0.94 : Number((p + 0.03).toFixed(2))));
      setEtaMinutes((m) => (m <= 3 ? 3 : m - 1));
    }, 4000);
    return () => clearInterval(t);
  }, [order]);

  if (!order) return null;

  const dest = getCityCenter(order.city);
  const origin = { lat: dest.lat + 0.018, lng: dest.lng - 0.024 };
  const courierPos = {
    lat: origin.lat + (dest.lat - origin.lat) * progress,
    lng: origin.lng + (dest.lng - origin.lng) * progress,
  };
  const stepIndex = STEPS.findIndex((s) => s.id === order.status);
  const activeStep = stepIndex < 0 ? 0 : stepIndex;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = draft.trim();
    if (!txt) return;
    setMessages((prev) => [
      ...prev,
      { from: 'me', text: txt },
      { from: 'courier', text: 'Got it, thank you. I will call upon arrival for the 21+ ID check.' },
    ]);
    setDraft('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#C79338]/30 bg-white shadow-2xl dark:bg-[#110A1C]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-amber-200/15">
          <div>
            <p className="font-mono text-xs font-semibold text-[#B8791E] uppercase dark:text-[#E5B466]">
              Live Delivery Tracking · {order.id}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]">
              {order.status === 'delivered'
                ? 'Delivered & Verified'
                : `Arriving in ~${etaMinutes} min`}
            </h2>
          </div>
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tracking"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-amber-200/20 dark:hover:bg-white/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-12">
          {/* Live Google Map */}
          <div className="space-y-4 lg:col-span-7">
            <div className="no-print h-72 overflow-hidden rounded-2xl border border-[#C79338]/25">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={courierPos}
                defaultZoom={13}
                gestureHandling="greedy"
                disableDefaultUI
                style={{ width: '100%', height: '100%' }}
              >
                <AdvancedMarker position={origin}>
                  <div className="rounded-lg border border-amber-500 bg-slate-900 px-2 py-1 text-[10px] font-bold text-[#F5DC9F] shadow">
                    Store Dispatch
                  </div>
                </AdvancedMarker>
                <AdvancedMarker position={dest}>
                  <div className="rounded-lg border border-emerald-500 bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-100 shadow">
                    Drop-off
                  </div>
                </AdvancedMarker>
                <AdvancedMarker position={courierPos} zIndex={30}>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#E5B466] bg-[#160C22] text-[#F5DC9F] shadow-lg">
                    <Navigation className="h-4 w-4" />
                  </div>
                </AdvancedMarker>
              </GoogleMap>
            </div>

            {/* 4-Step Progress Bar */}
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((st, idx) => (
                <div key={st.id}>
                  <div
                    className={`h-2 w-full rounded-full transition-colors ${
                      idx <= activeStep
                        ? 'bg-[#C88424] dark:bg-[#E5B466]'
                        : 'bg-slate-200 dark:bg-white/10'
                    }`}
                  />
                  <p className="mt-1.5 text-[11px] font-semibold text-slate-600 dark:text-[#D6C7B2]">
                    {st.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Receipt Summary */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-amber-200/15 dark:bg-[#0B0613]">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-[#9D8DA8]">
                <span>{fmtDateTime(order.createdAt)}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  21+ ID Required
                </span>
              </div>
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between py-1">
                  <span>
                    {item.qty}× {item.name}
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatMoneyWithCurrency(item.price * item.qty, currency)}
                  </span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-amber-200/15">
                <span>Total ({order.paymentMethod.replace('_', ' ')})</span>
                <span className="font-mono tabular-nums">
                  {formatMoneyWithCurrency(order.total, currency)}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-[#9D8DA8]">
                Delivering to: {order.address}, {order.city}
              </p>
            </div>
          </div>

          {/* Driver Card + Quick Chat */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-amber-200/15 dark:bg-[#191027]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#C88424] to-[#4B1468] text-white">
                    <Truck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#B8791E] dark:text-[#E5B466]">
                      Verified Courier
                    </p>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-[#F7F1E6]">
                      Faisal Al Qahtani
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  4.9
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-[#D6C7B2]">
                <Phone className="h-3.5 w-3.5" />
                +971 50 XXX 1103 · Climate-sealed box
              </p>
            </div>

            {/* In-App Driver Chat */}
            <div className="no-print flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#0B0613]">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-amber-200/10 dark:text-[#D6C7B2]">
                <MessageSquare className="h-3.5 w-3.5 text-[#B8791E] dark:text-[#E5B466]" />
                Courier Chat
              </div>
              <div className="max-h-48 flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[88%] rounded-xl px-3 py-2 leading-relaxed ${
                      m.from === 'me'
                        ? 'ml-auto bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                        : 'bg-slate-100 text-slate-800 dark:bg-[#191027] dark:text-[#F7F1E6]'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleSend}
                className="flex gap-2 border-t border-slate-100 p-2.5 dark:border-amber-200/10"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Message courier..."
                  className="h-9 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-amber-200/15 dark:bg-[#140B21]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="nl-btn-primary flex h-9 w-9 items-center justify-center rounded-lg"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
