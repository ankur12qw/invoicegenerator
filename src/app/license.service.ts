import { Injectable, signal } from '@angular/core';
import { APP } from './config';
import { readJson, writeJson } from './models';

const LICENSE_KEY = 'si.license.v2';
const VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';

interface StoredLicense {
  key: string;
}

interface GumroadPurchase {
  refunded?: boolean;
  chargebacked?: boolean;
  disputed?: boolean;
  dispute_won?: boolean;
  subscription_ended_at?: string | null;
  subscription_cancelled_at?: string | null;
  subscription_failed_at?: string | null;
}

interface GumroadResponse {
  success: boolean;
  uses?: number;
  message?: string;
  purchase?: GumroadPurchase;
}

/** "invalid" = Gumroad gave a definite answer that the key is bad. "unavailable" = couldn't ask. */
class LicenseError extends Error {
  constructor(message: string, readonly kind: 'invalid' | 'unavailable') {
    super(message);
  }
}

/**
 * Pro unlock via Gumroad license keys, checked from the browser (no server, no secret).
 *
 * Gumroad quirks handled here:
 * - A refunded / charged-back key still returns success: true, so purchase flags are checked.
 * - Every verify call counts a "use" unless increment_uses_count=false. Only a new activation
 *   on this browser counts a use; startup re-checks don't.
 * - Uses can't be reset from the browser. You can reset them in the Gumroad sales dashboard.
 *
 * A determined user could bypass a client-side check; that's an accepted trade-off at this price.
 */
@Injectable({ providedIn: 'root' })
export class LicenseService {
  private stored = readJson<StoredLicense>(LICENSE_KEY);
  readonly isPro = signal(!!this.stored);

  constructor() {
    void this.recheck();
  }

  async activate(rawKey: string): Promise<void> {
    const key = rawKey.trim();
    if (!key) throw new Error('Enter your license key.');
    if (!APP.gumroadProductId) throw new Error('Payments are not set up yet (missing product ID).');

    // Free check first, so a bad or used-up key doesn't burn a use.
    const check = await this.verify(key, false);
    this.assertActive(check);
    const alreadyHere = this.stored?.key === key;
    if (!alreadyHere && (check.uses ?? 0) >= APP.maxActivations) {
      throw new Error(
        `This key is already used on ${APP.maxActivations} devices. Contact support to reset it.`,
      );
    }
    if (!alreadyHere) await this.verify(key, true);

    this.stored = { key };
    writeJson(LICENSE_KEY, this.stored);
    this.isPro.set(true);
  }

  /** Removes Pro from this browser. (The use count is only reset from your Gumroad dashboard.) */
  deactivate(): void {
    this.stored = null;
    localStorage.removeItem(LICENSE_KEY);
    this.isPro.set(false);
  }

  /** On startup: lock Pro if the key was refunded/disabled. Network or Gumroad outages keep Pro. */
  private async recheck(): Promise<void> {
    if (!this.stored || !APP.gumroadProductId) return;
    try {
      this.assertActive(await this.verify(this.stored.key, false));
    } catch (e) {
      if (e instanceof LicenseError && e.kind === 'invalid') this.deactivate();
    }
  }

  private assertActive(res: GumroadResponse): void {
    const p = res.purchase ?? {};
    const ended = [p.subscription_ended_at, p.subscription_cancelled_at, p.subscription_failed_at]
      .some((t) => t && new Date(t).getTime() < Date.now());
    if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won) || ended) {
      throw new LicenseError('This purchase was refunded or cancelled.', 'invalid');
    }
  }

  private async verify(key: string, countUse: boolean): Promise<GumroadResponse> {
    let res: Response;
    try {
      res = await fetch(VERIFY_URL, {
        method: 'POST',
        body: new URLSearchParams({
          product_id: APP.gumroadProductId,
          license_key: key,
          increment_uses_count: String(countUse),
        }),
      });
    } catch {
      throw new LicenseError('Could not reach Gumroad. Check your connection.', 'unavailable');
    }
    const data = (await res.json().catch(() => null)) as GumroadResponse | null;
    if (res.status === 404 || (res.ok && data && !data.success)) {
      throw new LicenseError('That license key is not valid for this product.', 'invalid');
    }
    if (!res.ok || !data) {
      throw new LicenseError(`Gumroad is not responding (${res.status}). Try again shortly.`, 'unavailable');
    }
    return data;
  }
}
