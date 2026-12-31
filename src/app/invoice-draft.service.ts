import { Injectable, Signal, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { map } from 'rxjs';
import {
  DocType, Invoice, LineItem, Party, emptyParty, isoDate, nextNumber, readJson, writeJson,
} from './models';

const DRAFT_KEY = 'si.draft.v1';

/** Holds the invoice being edited and saves it to the browser automatically. */
@Injectable({ providedIn: 'root' })
export class InvoiceDraft {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    docType: this.fb.control<DocType>('invoice'),
    number: 'INV-0001',
    issueDate: isoDate(),
    dueDate: isoDate(14),
    currency: 'USD',
    from: this.partyGroup(),
    to: this.partyGroup(),
    items: this.fb.array([this.itemGroup()]),
    taxRate: 0,
    discount: 0,
    notes: '',
    logo: this.fb.control<string | null>(null),
    accent: '#2563eb',
  });

  readonly value: Signal<Invoice>;

  constructor() {
    const saved = readJson<Partial<Invoice>>(DRAFT_KEY);
    if (saved) this.setInvoice(saved);

    this.value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
      initialValue: this.form.getRawValue(),
    });
    effect(() => writeJson(DRAFT_KEY, this.value()));
  }

  get items() {
    return this.form.controls.items;
  }

  addItem(): void {
    this.items.push(this.itemGroup());
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
    if (this.items.length === 0) this.addItem();
  }

  setClient(party: Party): void {
    this.form.controls.to.setValue({ ...emptyParty(), ...party });
  }

  /** Clears the client and items, keeps your own details/branding, bumps the number. */
  newDocument(): void {
    const v = this.form.getRawValue();
    this.setInvoice({
      ...v,
      number: nextNumber(v.number),
      issueDate: isoDate(),
      dueDate: isoDate(14),
      to: emptyParty(),
      items: [],
      notes: '',
    });
  }

  /** Replaces the whole form. Tolerates old/partial saved data. */
  private setInvoice(inv: Partial<Invoice>): void {
    const items = inv.items?.length ? inv.items : [{}];
    this.form.setControl('items', this.fb.array(items.map((i) => this.itemGroup(i))));
    const { items: _ignored, ...rest } = inv;
    this.form.patchValue({
      ...rest,
      from: { ...emptyParty(), ...inv.from },
      to: { ...emptyParty(), ...inv.to },
    });
  }

  private partyGroup(p: Partial<Party> = {}) {
    const v = { ...emptyParty(), ...p };
    return this.fb.group({
      name: v.name, email: v.email, phone: v.phone, address: v.address, taxId: v.taxId,
    });
  }

  private itemGroup(i: Partial<LineItem> = {}) {
    return this.fb.group({
      description: i.description ?? '',
      quantity: i.quantity ?? 1,
      rate: i.rate ?? 0,
    });
  }
}
