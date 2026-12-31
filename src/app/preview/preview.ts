import { Component, computed, inject } from '@angular/core';
import { APP } from '../config';
import { InvoiceDraft } from '../invoice-draft.service';
import { LicenseService } from '../license.service';
import { computeTotals, lineAmount, num } from '../models';

const DEFAULT_ACCENT = '#2563eb';

@Component({
  selector: 'app-preview',
  templateUrl: './preview.html',
})
export class Preview {
  private readonly draft = inject(InvoiceDraft);
  protected readonly license = inject(LicenseService);
  protected readonly appName = APP.name;

  protected readonly inv = this.draft.value;
  protected readonly totals = computed(() => computeTotals(this.inv()));
  protected readonly isQuote = computed(() => this.inv().docType === 'quote');
  protected readonly accent = computed(() =>
    this.license.isPro() ? this.inv().accent || DEFAULT_ACCENT : DEFAULT_ACCENT,
  );
  protected readonly logo = computed(() => (this.license.isPro() ? this.inv().logo : null));

  private readonly formatter = computed(() => {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: this.inv().currency });
    } catch {
      return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2 });
    }
  });

  protected readonly lineAmount = lineAmount;
  protected readonly num = num;

  protected money(value: number): string {
    return this.formatter().format(value);
  }

  protected date(iso: string): string {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { dateStyle: 'medium' });
  }
}
