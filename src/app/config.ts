/**
 * Everything you need to change before launching lives here.
 * See README.md → "Set up payments (Gumroad)".
 */
export const APP = {
  name: 'Billwisp',
  /** Shown on the Pro button and dialog. Keep in sync with your Gumroad price. */
  priceLabel: '$12 one-time',
  /** Your Gumroad product page, e.g. https://yourname.gumroad.com/l/billwisp-pro */
  checkoutUrl: 'https://sbankur.gumroad.com/l/ilkiut',
  /**
   * Gumroad product ID (a string). Find it in the product editor: Content → Insert →
   * License key block shows the ID. Pro activation is disabled while this is empty.
   */
  gumroadProductId: 'mdUF4V8BB-Bt0EoeBfd8tw==',
  /** How many browsers/devices one key can unlock. */
  maxActivations: 3,
  /** Shown to customers who need help (e.g. resetting a key). */
  supportEmail: '',
};

export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'NZD', 'SGD', 'AED', 'ZAR', 'JPY', 'CHF', 'PKR', 'NGN',
];
