export type CurrencyCode =
  // Middle East & Africa
  | 'AED'
  | 'SAR'
  | 'QAR'
  | 'KWD'
  | 'BHD'
  | 'OMR'
  | 'EGP'
  | 'JOD'
  | 'LBP'
  | 'MAD'
  | 'ZAR'
  | 'NGN'
  | 'KES'
  | 'ILS'
  // Europe
  | 'EUR'
  | 'GBP'
  | 'CHF'
  | 'TRY'
  | 'SEK'
  | 'NOK'
  | 'DKK'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON'
  | 'RUB'
  // Americas
  | 'USD'
  | 'CAD'
  | 'MXN'
  | 'BRL'
  | 'ARS'
  | 'CLP'
  | 'COP'
  // Asia-Pacific
  | 'JPY'
  | 'CNY'
  | 'HKD'
  | 'SGD'
  | 'KRW'
  | 'INR'
  | 'THB'
  | 'MYR'
  | 'IDR'
  | 'PHP'
  | 'VND'
  | 'PKR'
  | 'AUD'
  | 'NZD';

export type CurrencyRegion = 'Middle East & Africa' | 'Europe' | 'Americas' | 'Asia-Pacific';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  region: CurrencyRegion;
  rateFromAed: number;
  decimals: number;
}

export const CURRENCY_KEY = 'nightlife_currency_v1';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  // Middle East & Africa
  AED: { code: 'AED', symbol: 'AED', label: 'UAE Dirham', region: 'Middle East & Africa', rateFromAed: 1, decimals: 0 },
  SAR: { code: 'SAR', symbol: 'SAR', label: 'Saudi Riyal', region: 'Middle East & Africa', rateFromAed: 1.02, decimals: 0 },
  QAR: { code: 'QAR', symbol: 'QAR', label: 'Qatari Riyal', region: 'Middle East & Africa', rateFromAed: 0.99, decimals: 0 },
  KWD: { code: 'KWD', symbol: 'KWD', label: 'Kuwaiti Dinar', region: 'Middle East & Africa', rateFromAed: 0.084, decimals: 2 },
  BHD: { code: 'BHD', symbol: 'BHD', label: 'Bahraini Dinar', region: 'Middle East & Africa', rateFromAed: 0.103, decimals: 2 },
  OMR: { code: 'OMR', symbol: 'OMR', label: 'Omani Rial', region: 'Middle East & Africa', rateFromAed: 0.105, decimals: 2 },
  EGP: { code: 'EGP', symbol: 'EGP', label: 'Egyptian Pound', region: 'Middle East & Africa', rateFromAed: 13.4, decimals: 0 },
  JOD: { code: 'JOD', symbol: 'JOD', label: 'Jordanian Dinar', region: 'Middle East & Africa', rateFromAed: 0.193, decimals: 2 },
  LBP: { code: 'LBP', symbol: 'LBP', label: 'Lebanese Pound', region: 'Middle East & Africa', rateFromAed: 24380, decimals: 0 },
  MAD: { code: 'MAD', symbol: 'MAD', label: 'Moroccan Dirham', region: 'Middle East & Africa', rateFromAed: 2.72, decimals: 0 },
  ZAR: { code: 'ZAR', symbol: 'R', label: 'South African Rand', region: 'Middle East & Africa', rateFromAed: 4.95, decimals: 0 },
  NGN: { code: 'NGN', symbol: '₦', label: 'Nigerian Naira', region: 'Middle East & Africa', rateFromAed: 420, decimals: 0 },
  KES: { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling', region: 'Middle East & Africa', rateFromAed: 35.2, decimals: 0 },
  ILS: { code: 'ILS', symbol: '₪', label: 'Israeli Shekel', region: 'Middle East & Africa', rateFromAed: 1.0, decimals: 0 },

  // Europe
  EUR: { code: 'EUR', symbol: '€', label: 'Euro', region: 'Europe', rateFromAed: 0.251, decimals: 0 },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound', region: 'Europe', rateFromAed: 0.214, decimals: 0 },
  CHF: { code: 'CHF', symbol: 'CHF', label: 'Swiss Franc', region: 'Europe', rateFromAed: 0.24, decimals: 0 },
  TRY: { code: 'TRY', symbol: '₺', label: 'Turkish Lira', region: 'Europe', rateFromAed: 9.5, decimals: 0 },
  SEK: { code: 'SEK', symbol: 'kr', label: 'Swedish Krona', region: 'Europe', rateFromAed: 2.95, decimals: 0 },
  NOK: { code: 'NOK', symbol: 'kr', label: 'Norwegian Krone', region: 'Europe', rateFromAed: 3.01, decimals: 0 },
  DKK: { code: 'DKK', symbol: 'kr', label: 'Danish Krone', region: 'Europe', rateFromAed: 1.87, decimals: 0 },
  PLN: { code: 'PLN', symbol: 'zł', label: 'Polish Złoty', region: 'Europe', rateFromAed: 1.09, decimals: 0 },
  CZK: { code: 'CZK', symbol: 'Kč', label: 'Czech Koruna', region: 'Europe', rateFromAed: 6.45, decimals: 0 },
  HUF: { code: 'HUF', symbol: 'Ft', label: 'Hungarian Forint', region: 'Europe', rateFromAed: 102, decimals: 0 },
  RON: { code: 'RON', symbol: 'lei', label: 'Romanian Leu', region: 'Europe', rateFromAed: 1.25, decimals: 0 },
  RUB: { code: 'RUB', symbol: '₽', label: 'Russian Ruble', region: 'Europe', rateFromAed: 26.5, decimals: 0 },

  // Americas
  USD: { code: 'USD', symbol: '$', label: 'US Dollar', region: 'Americas', rateFromAed: 0.272, decimals: 0 },
  CAD: { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar', region: 'Americas', rateFromAed: 0.38, decimals: 0 },
  MXN: { code: 'MXN', symbol: 'MX$', label: 'Mexican Peso', region: 'Americas', rateFromAed: 5.45, decimals: 0 },
  BRL: { code: 'BRL', symbol: 'R$', label: 'Brazilian Real', region: 'Americas', rateFromAed: 1.64, decimals: 0 },
  ARS: { code: 'ARS', symbol: 'AR$', label: 'Argentine Peso', region: 'Americas', rateFromAed: 278, decimals: 0 },
  CLP: { code: 'CLP', symbol: 'CL$', label: 'Chilean Peso', region: 'Americas', rateFromAed: 265, decimals: 0 },
  COP: { code: 'COP', symbol: 'CO$', label: 'Colombian Peso', region: 'Americas', rateFromAed: 1180, decimals: 0 },

  // Asia-Pacific
  JPY: { code: 'JPY', symbol: '¥', label: 'Japanese Yen', region: 'Asia-Pacific', rateFromAed: 41.8, decimals: 0 },
  CNY: { code: 'CNY', symbol: '¥', label: 'Chinese Yuan', region: 'Asia-Pacific', rateFromAed: 1.97, decimals: 0 },
  HKD: { code: 'HKD', symbol: 'HK$', label: 'Hong Kong Dollar', region: 'Asia-Pacific', rateFromAed: 2.12, decimals: 0 },
  SGD: { code: 'SGD', symbol: 'S$', label: 'Singapore Dollar', region: 'Asia-Pacific', rateFromAed: 0.365, decimals: 0 },
  KRW: { code: 'KRW', symbol: '₩', label: 'South Korean Won', region: 'Asia-Pacific', rateFromAed: 382, decimals: 0 },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee', region: 'Asia-Pacific', rateFromAed: 23.1, decimals: 0 },
  THB: { code: 'THB', symbol: '฿', label: 'Thai Baht', region: 'Asia-Pacific', rateFromAed: 9.4, decimals: 0 },
  MYR: { code: 'MYR', symbol: 'RM', label: 'Malaysian Ringgit', region: 'Asia-Pacific', rateFromAed: 1.21, decimals: 0 },
  IDR: { code: 'IDR', symbol: 'Rp', label: 'Indonesian Rupiah', region: 'Asia-Pacific', rateFromAed: 4320, decimals: 0 },
  PHP: { code: 'PHP', symbol: '₱', label: 'Philippine Peso', region: 'Asia-Pacific', rateFromAed: 15.9, decimals: 0 },
  VND: { code: 'VND', symbol: '₫', label: 'Vietnamese Dong', region: 'Asia-Pacific', rateFromAed: 6910, decimals: 0 },
  PKR: { code: 'PKR', symbol: 'Rs', label: 'Pakistani Rupee', region: 'Asia-Pacific', rateFromAed: 75.8, decimals: 0 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'Australian Dollar', region: 'Asia-Pacific', rateFromAed: 0.422, decimals: 0 },
  NZD: { code: 'NZD', symbol: 'NZ$', label: 'New Zealand Dollar', region: 'Asia-Pacific', rateFromAed: 0.468, decimals: 0 },
};

export const CURRENCY_CODES: CurrencyCode[] = Object.keys(CURRENCIES) as CurrencyCode[];

export const CURRENCY_REGIONS: CurrencyRegion[] = [
  'Middle East & Africa',
  'Europe',
  'Americas',
  'Asia-Pacific',
];

export function formatMoneyWithCurrency(amountAed: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.AED;
  const converted = (Number(amountAed) || 0) * cfg.rateFromAed;
  const formatted =
    cfg.decimals > 0
      ? converted.toLocaleString(undefined, {
          minimumFractionDigits: cfg.decimals,
          maximumFractionDigits: cfg.decimals,
        })
      : Math.round(converted).toLocaleString();
  if (cfg.symbol.length === 1 || cfg.symbol.endsWith('$')) {
    return `${cfg.symbol}${formatted}`;
  }
  return `${cfg.symbol} ${formatted}`;
}
