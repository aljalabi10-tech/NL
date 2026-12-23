import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  MapPin,
  ShieldCheck,
  Tag,
  Truck,
} from 'lucide-react';
import type {
  AppRoute,
  CartItem,
  DeliverySpeed,
  Language,
  PaymentMethod,
  PromoCode,
  Store,
  StoreOrder,
  StoreProduct,
  User,
} from '../types';
import {
  CLUB_TIERS,
  getUserClubTier,
  getUserVipCarePoints,
} from '../data/membership';
import { CITIES } from '../data/seed';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';

interface CheckoutViewProps {
  cart: CartItem[];
  products: StoreProduct[];
  stores: Store[];
  promos: PromoCode[];
  user: User | null;
  lang: Language;
  currency?: CurrencyCode;
  onPlaceOrder: (input: {
    address: string;
    city: string;
    phone: string;
    instructions: string;
    deliverySpeed: DeliverySpeed;
    paymentMethod: PaymentMethod;
    promoCode?: string;
    promoDiscount: number;
    clubDiscount: number;
    pointsRedeemed: number;
    pointsDiscount: number;
    deliveryFee: number;
    vipCareEarned: number;
    idVerified21: boolean;
  }) => StoreOrder | null;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutView({
  cart,
  products,
  stores,
  promos,
  user,
  lang,
  currency = 'AED',
  onPlaceOrder,
  onNavigate,
}: CheckoutViewProps) {
  const isAr = lang === 'ar';
  const fmtMoney = (n: number) => formatMoneyWithCurrency(n, currency);
  const [city, setCity] = useState('Dubai');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '+971 ');
  const [instructions, setInstructions] = useState('');
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8892');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('•••');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [idVerified21, setIdVerified21] = useState(true);
  const [confirmedOrder, setConfirmedOrder] = useState<StoreOrder | null>(null);

  const detailed = useMemo(
    () =>
      cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          if (!product) return null;
          const store = stores.find((s) => s.id === product.storeId);
          return { ...ci, product, store };
        })
        .filter(Boolean) as {
        productId: string;
        qty: number;
        product: StoreProduct;
        store: Store | undefined;
      }[],
    [cart, products, stores]
  );

  const subtotal = detailed.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const deliveryFee =
    deliverySpeed === 'express' ? 35 : deliverySpeed === 'venue_table' ? 45 : 20;
  const clubTier = getUserClubTier(user);
  const clubCfg = CLUB_TIERS[clubTier];
  const vipPoints = getUserVipCarePoints(user);

  const clubDiscount = user
    ? Math.round((subtotal * clubCfg.discountPercent) / 100)
    : 0;
  const promoDiscount = appliedPromo && subtotal >= appliedPromo.minSpend
    ? appliedPromo.discountType === 'percent'
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, appliedPromo.value)
    : 0;
  const afterDiscounts = Math.max(0, subtotal - clubDiscount - promoDiscount);
  const maxPts = user ? Math.min(vipPoints, Math.floor(afterDiscounts * 0.25)) : 0;
  const pointsRedeemed = redeemPoints ? maxPts : 0;
  const pointsDiscount = pointsRedeemed;
  const total = Math.max(0, afterDiscounts - pointsDiscount + deliveryFee);
  const vipCareEarned = Math.max(
    15,
    Math.round((total / 20) * clubCfg.pointsMultiplier)
  );

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const match = promos.find((p) => p.active && p.code.toUpperCase() === code);
    if (!match) {
      setAppliedPromo(null);
      setPromoError('Invalid or inactive promo code.');
      return;
    }
    if (subtotal < match.minSpend) {
      setAppliedPromo(null);
      setPromoError(`Minimum order ${fmtMoney(match.minSpend)} required.`);
      return;
    }
    setAppliedPromo(match);
    setPromoError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate({ name: 'login' });
      return;
    }
    if (!idVerified21) return;
    const order = onPlaceOrder({
      address: address.trim(),
      city,
      phone: phone.trim(),
      instructions: instructions.trim(),
      deliverySpeed,
      paymentMethod,
      promoCode: appliedPromo?.code,
      promoDiscount,
      clubDiscount,
      pointsRedeemed,
      pointsDiscount,
      deliveryFee,
      vipCareEarned,
      idVerified21,
    });
    if (order) setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const steps = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 pb-24 sm:px-6">
        <div className="rounded-3xl border border-emerald-500/30 bg-white p-7 text-center shadow-lg dark:bg-[#120A1E] sm:p-9">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
          <p className="mt-3 font-mono text-xs font-bold tracking-[0.2em] text-emerald-700 uppercase dark:text-emerald-400">
            Order #{confirmedOrder.id}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-[#F4EFFA]">
            {isAr ? 'تم تأكيد طلب التوصيل!' : 'Delivery Confirmed!'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#B6A7CA]">
            Delivering to <strong>{confirmedOrder.address}, {confirmedOrder.city}</strong> · Earned{' '}
            <strong className="text-[#C7721B] dark:text-[#E5B466]">
              +{confirmedOrder.vipCareEarned} VIP Care pts
            </strong>
          </p>

          <div className="mt-6 grid grid-cols-4 gap-2 text-xs">
            {steps.map((label, idx) => (
              <div key={label} className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-2 w-full rounded-full ${
                    idx === 0
                      ? 'bg-emerald-600 dark:bg-emerald-400'
                      : 'bg-slate-200 dark:bg-white/10'
                  }`}
                />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-[#CBBFDB]">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-sm dark:border-amber-200/12 dark:bg-[#0B0514]">
            {confirmedOrder.items.map((item) => (
              <div key={item.productId} className="flex justify-between py-1">
                <span>
                  {item.qty}× {item.name}
                </span>
                <span className="font-mono tabular-nums">
                  {fmtMoney(item.price * item.qty)}
                </span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-amber-200/12">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">
                {fmtMoney(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'shop' })}
              className="nl-btn-primary h-11 rounded-xl px-5 text-sm"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'dashboard' })}
              className="h-11 rounded-xl border border-slate-300 px-5 text-sm font-semibold dark:border-amber-200/20"
            >
              Go to Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (detailed.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
          {isAr ? 'سلة التسوق فارغة' : 'Your shopping bag is empty'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#9386A8]">
          Add items from the Cigar Shop, Tobacco Shop, or Local Stores to check out.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'shop' })}
          className="nl-btn-primary mt-5 h-11 rounded-xl px-6 text-sm"
        >
          Browse Stores
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-12 md:pb-20 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate({ name: 'shop' })}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-[#9386A8] dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </button>

      <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
        {isAr ? 'التوصيل والدفع الآمن' : 'Delivery & Payment'}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Delivery + Payment Details */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
              <MapPin className="h-5 w-5 text-[#C7721B] dark:text-[#E5B466]" />
              Delivery Details
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                >
                  {CITIES.filter((c) => c !== 'All Cities').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Contact Mobile (SMS Updates)
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Street, Building &amp; Apartment / Venue Table
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Marina Gate Tower 2, Apt 1804 or Velvet Lounge Table V7"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Courier Instructions (optional)
                </label>
                <input
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Leave with concierge, call on arrival..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                <Truck className="h-4 w-4" />
                Delivery Speed
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {[
                  { id: 'express' as DeliverySpeed, title: 'Express 45-min', fee: 35 },
                  { id: 'scheduled' as DeliverySpeed, title: 'Scheduled Tonight', fee: 20 },
                  { id: 'venue_table' as DeliverySpeed, title: 'To My Venue Table', fee: 45 },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliverySpeed(opt.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      deliverySpeed === opt.id
                        ? 'border-[#C7721B] bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466] dark:bg-[#E5B466]/15 dark:text-[#E5B466]'
                        : 'border-slate-200 bg-slate-50 dark:border-amber-200/12 dark:bg-[#0B0514]'
                    }`}
                  >
                    <span className="block text-xs font-bold">{opt.title}</span>
                    <span className="font-mono text-[11px]">{fmtMoney(opt.fee)}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
              <CreditCard className="h-5 w-5 text-[#C7721B] dark:text-[#E5B466]" />
              Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: 'card' as PaymentMethod, label: 'Card' },
                { id: 'apple_pay' as PaymentMethod, label: 'Apple Pay' },
                { id: 'google_pay' as PaymentMethod, label: 'Google Pay' },
                { id: 'pay_later' as PaymentMethod, label: 'Cash on Delivery' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`h-11 rounded-xl border text-xs font-semibold ${
                    paymentMethod === pm.id
                      ? 'border-[#C7721B] bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466] dark:bg-[#E5B466]/15 dark:text-[#E5B466]'
                      : 'border-slate-200 bg-slate-50 dark:border-amber-200/12 dark:bg-[#0B0514]'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <input
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="Card number"
                  className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs sm:col-span-3 dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
                <input
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="MM/YY"
                  className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs sm:col-span-2 dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
                <input
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  placeholder="CVC"
                  className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>
            )}

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-50/50 p-3.5 text-xs dark:border-[#E5B466]/30 dark:bg-[#E5B466]/10">
              <input
                type="checkbox"
                required
                checked={idVerified21}
                onChange={(e) => setIdVerified21(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#C7721B]"
              />
              <span className="leading-relaxed">
                <strong className="flex items-center gap-1 font-semibold text-slate-900 dark:text-[#F4EFFA]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C7721B] dark:text-[#E5B466]" />
                  21+ ID Verification on Delivery Required
                </strong>
                <span className="text-slate-600 dark:text-[#CBBFDB]">
                  I confirm I am at least 21 years old and will present a valid ID to receive any cigar or tobacco items.
                </span>
              </span>
            </label>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/18 dark:bg-[#120A1E]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
              Order Summary ({detailed.reduce((s, i) => s + i.qty, 0)} items)
            </h2>

            <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-amber-200/10">
              {detailed.map(({ product, store, qty }) => (
                <li key={product.id} className="flex justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      {qty}× {product.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">
                      {store?.name || product.brand}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono tabular-nums">
                    {fmtMoney(product.price * qty)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code */}
            <div className="mt-4">
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                <Tag className="h-3.5 w-3.5" />
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="NIGHT10 or VIP500"
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs uppercase dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="h-10 rounded-xl border border-slate-300 px-3.5 text-xs font-semibold dark:border-amber-200/20"
                >
                  Apply
                </button>
              </div>
              {promoError && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{promoError}</p>
              )}
            </div>

            {user && maxPts > 0 && (
              <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#C7721B]/35 bg-[#C7721B]/5 p-3 text-xs dark:border-[#E5B466]/30 dark:bg-[#E5B466]/10">
                <input
                  type="checkbox"
                  checked={redeemPoints}
                  onChange={(e) => setRedeemPoints(e.target.checked)}
                  className="h-4 w-4 accent-[#C7721B]"
                />
                <Crown className="h-4 w-4 text-[#C7721B] dark:text-[#E5B466]" />
                <span>
                  Redeem <strong>{maxPts} VIP Care pts</strong> (−{fmtMoney(maxPts)})
                </span>
              </label>
            )}

            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-amber-200/12">
              <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{fmtMoney(subtotal)}</span>
              </div>
              {clubDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>
                    {clubCfg.metal} {clubCfg.name} (−{clubCfg.discountPercent}%)
                  </span>
                  <span className="font-mono tabular-nums">−{fmtMoney(clubDiscount)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span className="font-mono tabular-nums">−{fmtMoney(promoDiscount)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>VIP Care Points</span>
                  <span className="font-mono tabular-nums">−{fmtMoney(pointsDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                <span>Delivery</span>
                <span className="font-mono tabular-nums">{fmtMoney(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-bold text-slate-900 dark:border-amber-200/10 dark:text-[#F4EFFA]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{fmtMoney(total)}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]">
                <span>VIP Care Points earned</span>
                <span className="font-mono tabular-nums">+{vipCareEarned} pts</span>
              </div>
            </div>

            <button
              type="submit"
              className="nl-btn-primary mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm"
            >
              {user ? (
                <>
                  <Check className="h-4 w-4" />
                  Place Order · {fmtMoney(total)}
                </>
              ) : (
                'Sign In via SMS OTP to Order'
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
