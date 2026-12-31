import { Injectable, signal } from '@angular/core';
import { APP } from './config';
import { readJson, writeJson } from './models';

const LICENSE_KEY = 'si.license.v1';
const API = 'https://api.lemonsqueezy.com/v1/licenses';

interface StoredLicense {
  key: string;
  instanceId: string;
}

interface LemonResponse {
  valid?: boolean;
  activated?: boolean;
  deactivated?: boolean;
  error?: string | null;
  instance?: { id: string } | null;
  meta?: { product_id?: number } | null;
}

/**
 * Pro unlock via Lemon Squeezy license keys.
 * Note: this runs in the browser, so a determined user could bypass it.
 * That's an accepted trade-off for a low-price, no-server product.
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

    // Check first so a wrong-product key doesn't use up an activation.
    const check = await this.call('validate', { license_key: key });
    if (!check.valid && check.error) throw new Error(check.error);
    this.assertProduct(check);

    const res = await this.call('activate', {
      license_key: key,
      instance_name: `${APP.name} (${navigator.platform || 'web'})`,
    });
    if (!res.activated || !res.instance) throw new Error(res.error || 'Activation failed.');

    this.stored = { key, instanceId: res.instance.id };
    writeJson(LICENSE_KEY, this.stored);
    this.isPro.set(true);
  }

  /** Frees the activation so the key can be used on another device. */
  async deactivate(): Promise<void> {
    if (this.stored) {
      try {
        await this.call('deactivate', {
          license_key: this.stored.key,
          instance_id: this.stored.instanceId,
        });
      } catch {
        // Offline: still remove locally.
      }
    }
    this.clear();
  }

  /** On startup, lock Pro again if the key was refunded or disabled. Offline keeps Pro. */
  private async recheck(): Promise<void> {
    if (!this.stored) return;
    try {
      const res = await this.call('validate', {
        license_key: this.stored.key,
        instance_id: this.stored.instanceId,
      });
      if (res.valid === false) this.clear();
    } catch {
      // Network error: keep Pro.
    }
  }

  private assertProduct(res: LemonResponse): void {
    if (APP.lemonProductId && res.meta?.product_id !== APP.lemonProductId) {
      throw new Error('This license key is for a different product.');
    }
  }

  private clear(): void {
    this.stored = null;
    localStorage.removeItem(LICENSE_KEY);
    this.isPro.set(false);
  }

  private async call(action: string, body: Record<string, string>): Promise<LemonResponse> {
    let res: Response;
    try {
      res = await fetch(`${API}/${action}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(body),
      });
    } catch {
      throw new Error('Could not reach the license server. Check your connection.');
    }
    // Lemon Squeezy returns JSON with an "error" field on 4xx too.
    const data = (await res.json().catch(() => ({}))) as LemonResponse;
    if (!res.ok && !data.error) throw new Error(`License server error (${res.status}).`);
    return data;
  }
}
