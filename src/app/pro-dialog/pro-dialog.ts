import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { APP } from '../config';
import { LicenseService } from '../license.service';

@Component({
  selector: 'app-pro-dialog',
  templateUrl: './pro-dialog.html',
})
export class ProDialog {
  protected readonly license = inject(LicenseService);
  protected readonly app = APP;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  open(): void {
    this.error.set('');
    this.success.set('');
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected async activate(input: HTMLInputElement): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.license.activate(input.value);
      input.value = '';
      this.success.set('Pro unlocked. Thank you!');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Activation failed.');
    } finally {
      this.busy.set(false);
    }
  }

  protected async deactivate(): Promise<void> {
    this.busy.set(true);
    await this.license.deactivate();
    this.busy.set(false);
    this.success.set('License removed from this device.');
  }
}
