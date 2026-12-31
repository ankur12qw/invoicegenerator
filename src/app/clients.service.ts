import { Injectable, signal } from '@angular/core';
import { Party, readJson, writeJson } from './models';

const CLIENTS_KEY = 'si.clients.v1';

/** Saved clients (Pro), stored in the browser. */
@Injectable({ providedIn: 'root' })
export class ClientsService {
  readonly list = signal<Party[]>(readJson<Party[]>(CLIENTS_KEY) ?? []);

  /** Adds the client, or updates it if one with the same name and email exists. */
  save(client: Party): void {
    const same = (c: Party) =>
      c.name.trim().toLowerCase() === client.name.trim().toLowerCase() &&
      c.email.trim().toLowerCase() === client.email.trim().toLowerCase();
    const next = [...this.list().filter((c) => !same(c)), { ...client }].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    this.list.set(next);
    writeJson(CLIENTS_KEY, next);
  }

  remove(client: Party): void {
    const next = this.list().filter((c) => c !== client);
    this.list.set(next);
    writeJson(CLIENTS_KEY, next);
  }
}
