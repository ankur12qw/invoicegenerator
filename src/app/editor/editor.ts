import { Component, inject, output, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ClientsService } from '../clients.service';
import { CURRENCIES } from '../config';
import { InvoiceDraft } from '../invoice-draft.service';
import { LicenseService } from '../license.service';
import { Party } from '../models';

const MAX_LOGO_BYTES = 300 * 1024;
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

@Component({
  selector: 'app-editor',
  imports: [ReactiveFormsModule],
  templateUrl: './editor.html',
})
export class Editor {
  protected readonly draft = inject(InvoiceDraft);
  protected readonly license = inject(LicenseService);
  protected readonly clients = inject(ClientsService);
  protected readonly form = this.draft.form;
  protected readonly currencies = CURRENCIES;
  protected readonly message = signal('');

  /** Asks the app to open the Pro dialog. */
  readonly upgrade = output<void>();

  protected requirePro(): boolean {
    if (this.license.isPro()) return true;
    this.upgrade.emit();
    return false;
  }

  protected pickLogo(input: HTMLInputElement): void {
    if (this.requirePro()) input.click();
  }

  protected onLogo(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return this.flash('Logo must be PNG, JPG or WebP.');
    if (file.size > MAX_LOGO_BYTES) return this.flash('Logo must be under 300 KB.');
    const reader = new FileReader();
    reader.onload = () => this.form.controls.logo.setValue(String(reader.result));
    reader.readAsDataURL(file);
  }

  protected removeLogo(): void {
    this.form.controls.logo.setValue(null);
  }

  protected saveClient(): void {
    if (!this.requirePro()) return;
    const client = this.form.controls.to.getRawValue();
    if (!client.name.trim()) return this.flash('Enter the client name first.');
    this.clients.save(client);
    this.flash(`Saved ${client.name}.`);
  }

  protected loadClient(select: HTMLSelectElement): void {
    const client: Party | undefined = this.clients.list()[Number(select.value)];
    select.value = '';
    if (client) this.draft.setClient(client);
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3000);
  }
}
