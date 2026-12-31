import { Component, inject } from '@angular/core';
import { APP } from './config';
import { Editor } from './editor/editor';
import { InvoiceDraft } from './invoice-draft.service';
import { LicenseService } from './license.service';
import { Preview } from './preview/preview';
import { ProDialog } from './pro-dialog/pro-dialog';

@Component({
  selector: 'app-root',
  imports: [Editor, Preview, ProDialog],
  templateUrl: './app.html',
})
export class App {
  protected readonly draft = inject(InvoiceDraft);
  protected readonly license = inject(LicenseService);
  protected readonly appName = APP.name;

  protected newDocument(): void {
    if (confirm('Start a new document? Client, items and notes will be cleared. Your details are kept.')) {
      this.draft.newDocument();
    }
  }

  /** Uses the browser's "Save as PDF". File name defaults to the invoice number. */
  protected downloadPdf(): void {
    const previous = document.title;
    document.title = this.draft.value().number || 'invoice';
    window.addEventListener('afterprint', () => (document.title = previous), { once: true });
    window.print();
  }
}
