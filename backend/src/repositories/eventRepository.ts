import type { Db } from '../db/database';
import type { EventPatch, EventSearchFilters, NewEvent, TicketEvent } from '../domain/event';

export interface EventRepository {
  insert(event: NewEvent, nowIso: string): TicketEvent;
  findById(id: number): TicketEvent | undefined;
  findByCode(code: string): TicketEvent | undefined;
  update(id: number, patch: EventPatch, nowIso: string): TicketEvent | undefined;
  delete(id: number): boolean;
  listUpcoming(nowIso: string): TicketEvent[];
  searchUpcoming(filters: EventSearchFilters, nowIso: string): TicketEvent[];
  addSeats(id: number, seats: number, nowIso: string): TicketEvent | undefined;
  /** Atomically takes `seats` if that many are free. Returns false (and changes nothing) otherwise. */
  reserveSeats(id: number, seats: number, nowIso: string): boolean;
}

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  starts_at: string;
  price_cents: number;
  seats_available: number;
}

/** Escapes LIKE wildcards so user text is matched literally (used with ESCAPE '\\'). */
const escapeLike = (text: string) => text.replace(/[\\%_]/g, (char) => `\\${char}`);

export const toCents = (price: number) => Math.round(price * 100);

const toEvent = (row: EventRow): TicketEvent => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: row.price_cents / 100,
  seatsAvailable: row.seats_available,
});

/** Maps API field names to their column names for dynamic UPDATE statements. */
const UPDATABLE_COLUMNS: Record<keyof NewEvent, string> = {
  code: 'code',
  name: 'name',
  venue: 'venue',
  category: 'category',
  startsAt: 'starts_at',
  price: 'price_cents',
  seatsAvailable: 'seats_available',
};

export class SqliteEventRepository implements EventRepository {
  constructor(private readonly db: Db) {}

  insert(event: NewEvent, nowIso: string): TicketEvent {
    const result = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available, created_at, updated_at)
         VALUES (@code, @name, @venue, @category, @startsAt, @priceCents, @seatsAvailable, @now, @now)`,
      )
      .run({ ...event, priceCents: toCents(event.price), now: nowIso });
    return this.findById(Number(result.lastInsertRowid)) as TicketEvent;
  }

  findById(id: number): TicketEvent | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  findByCode(code: string): TicketEvent | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as
      | EventRow
      | undefined;
    return row && toEvent(row);
  }

  update(id: number, patch: EventPatch, nowIso: string): TicketEvent | undefined {
    const fields = Object.keys(patch) as (keyof NewEvent)[];
    const assignments = fields.map((field) => `${UPDATABLE_COLUMNS[field]} = @${field}`);
    const values: Record<string, unknown> = { ...patch, id, now: nowIso };
    if (patch.price !== undefined) values.price = toCents(patch.price);

    this.db
      .prepare(`UPDATE events SET ${[...assignments, 'updated_at = @now'].join(', ')} WHERE id = @id`)
      .run(values);
    return this.findById(id);
  }

  delete(id: number): boolean {
    return this.db.prepare('DELETE FROM events WHERE id = ?').run(id).changes > 0;
  }

  listUpcoming(nowIso: string): TicketEvent[] {
    const rows = this.db
      .prepare('SELECT * FROM events WHERE starts_at > ? ORDER BY starts_at ASC, id ASC')
      .all(nowIso) as EventRow[];
    return rows.map(toEvent);
  }

  searchUpcoming(filters: EventSearchFilters, nowIso: string): TicketEvent[] {
    const conditions = ['starts_at > @now'];
    const params: Record<string, string | number> = { now: nowIso };

    if (filters.name) {
      conditions.push("name LIKE @name ESCAPE '\\'");
      params.name = `%${escapeLike(filters.name)}%`;
    }
    if (filters.venue) {
      conditions.push("venue LIKE @venue ESCAPE '\\'");
      params.venue = `%${escapeLike(filters.venue)}%`;
    }
    if (filters.category) {
      conditions.push('category = @category COLLATE NOCASE');
      params.category = filters.category;
    }
    if (filters.startsFrom) {
      conditions.push('starts_at >= @startsFrom');
      params.startsFrom = filters.startsFrom;
    }
    if (filters.startsTo) {
      conditions.push('starts_at <= @startsTo');
      params.startsTo = filters.startsTo;
    }
    if (filters.minPrice !== undefined) {
      conditions.push('price_cents >= @minCents');
      params.minCents = toCents(filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      conditions.push('price_cents <= @maxCents');
      params.maxCents = toCents(filters.maxPrice);
    }

    const rows = this.db
      .prepare(`SELECT * FROM events WHERE ${conditions.join(' AND ')} ORDER BY starts_at ASC, id ASC`)
      .all(params) as EventRow[];
    return rows.map(toEvent);
  }

  addSeats(id: number, seats: number, nowIso: string): TicketEvent | undefined {
    this.db
      .prepare('UPDATE events SET seats_available = seats_available + ?, updated_at = ? WHERE id = ?')
      .run(seats, nowIso, id);
    return this.findById(id);
  }

  reserveSeats(id: number, seats: number, nowIso: string): boolean {
    // The WHERE clause makes check-and-decrement a single atomic statement.
    const result = this.db
      .prepare(
        `UPDATE events SET seats_available = seats_available - @seats, updated_at = @now
         WHERE id = @id AND seats_available >= @seats`,
      )
      .run({ id, seats, now: nowIso });
    return result.changes > 0;
  }
}
