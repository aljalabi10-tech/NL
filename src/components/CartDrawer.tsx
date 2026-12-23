import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type {
  AppRoute,
  CartItem,
  Language,
  Store,
  StoreProduct,
  User,
} from '../types';
import { CLUB_TIERS, getUserClubTier } from '../data/membership';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: StoreProduct[];
  stores: Store[];
  user: User | null;
  lang: Language;
  currency?: CurrencyCode;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  stores,
  user,
  lang,
  currency = 'AED',
  onUpdateQty,
  onClearCart,
  onNavigate,
}: CartDrawerProps) {
  if (!open) return null;
  const isAr = lang === 'ar';
  const fmtMoney = (n: number) => formatMoneyWithCurrency(n, currency);

  const detailed = cart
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
  }[];

  const subtotal = detailed.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const tier = getUserClubTier(user);
  const clubCfg = CLUB_TIERS[tier];
  const clubDiscount = user
    ? Math.round((subtotal * clubCfg.discountPercent) / 100)
    : 0;
  const deliveryFee = detailed.length > 0 ? 30 : 0;
  const estimatedTotal = Math.max(0, subtotal - clubDiscount + deliveryFee);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={onClose}
        className="flex-1 cursor-default"
      />
      <aside className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-amber-200/15 dark:bg-[#10081B]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-amber-200/12">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C7721B] dark:text-[#E5B466]" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
              {isAr ? 'سلة التسوق' : 'Shopping Bag'} ({detailed.reduce((s, i) => s + i.qty, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-amber-200/15 dark:hover:bg-white/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {detailed.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300 dark:text-[#4E4166]" />
              <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                {isAr ? 'سلة التسوق فارغة' : 'Your bag is empty'}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-[#9386A8]">
                {isAr
                  ? 'أضف منتجات من متجر السيجار أو التبغ أو المتاجر المحلية للتوصيل السريع.'
                  : 'Add items from our Cigar Shop, Tobacco Shop, or Local Stores for express delivery.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'shop' });
                }}
                className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-xs"
              >
                {isAr ? 'تصفح المتاجر' : 'Browse Stores'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {detailed.map(({ product, store, qty }) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-amber-200/12 dark:bg-[#170D26]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#C7721B] uppercase dark:text-[#E5B466]">
                        {store?.name || product.category}
                      </p>
                      <h3 className="truncate font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                        {product.unit} · {fmtMoney(product.price)}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                      {fmtMoney(product.price * qty)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white dark:border-amber-200/20 dark:bg-[#0B0514]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white dark:border-amber-200/20 dark:bg-[#0B0514]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -qty)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isAr ? 'حذف' : 'Remove'}
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-[#9386A8]"
              >
                {isAr ? 'تفريغ السلة' : 'Clear bag'}
              </button>
            </div>
          )}
        </div>

        {detailed.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50/70 p-5 dark:border-amber-200/12 dark:bg-[#0C0615]">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-[#B6A7CA]">
                <span>{isAr ? 'المجموع الفرعي' : 'Subtotal'}</span>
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
              <div className="flex justify-between text-slate-600 dark:text-[#B6A7CA]">
                <span>{isAr ? 'التوصيل السريع' : 'Express delivery'}</span>
                <span className="font-mono tabular-nums">{fmtMoney(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900 dark:border-amber-200/10 dark:text-[#F4EFFA]">
                <span>{isAr ? 'الإجمالي التقديري' : 'Estimated Total'}</span>
                <span className="font-mono tabular-nums">{fmtMoney(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate({ name: 'checkout' });
              }}
              className="nl-btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm"
            >
              {isAr ? 'متابعة للتوصيل والدفع' : 'Delivery & Payment'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
