/**
 * Everything you need to change before launching lives here.
 * See README.md → "Set up payments".
 */
export const APP = {
  name: 'SnapInvoice',
  /** Shown on the Pro button and dialog. Keep in sync with your Lemon Squeezy price. */
  priceLabel: '$12 one-time',
  /** Lemon Squeezy → Products → your product → Share → checkout link. */
  checkoutUrl: 'https://YOUR-STORE.lemonsqueezy.com/buy/YOUR-PRODUCT-ID',
  /**
   * Lemon Squeezy product ID (number). Keys from other products are rejected.
   * Leave 0 only while testing.
   */
  lemonProductId: 0,
};

export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'NZD', 'SGD', 'AED', 'ZAR', 'JPY', 'CHF', 'PKR', 'NGN',
];
