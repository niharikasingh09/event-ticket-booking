import type { Db } from '../db/database';
import type { Booking, BookingStatus } from '../domain/booking';
import { fromCents } from '../domain/money';

export interface NewBooking {
  userId: number;
  eventId: number;
  tickets: number;
  totalPriceCents: number;
  bookedAt: string;
}

export interface BookingRepository {
  insert(booking: NewBooking): Booking;
  findById(id: number): Booking | undefined;
  /** A user's bookings, newest first. */
  listByUser(userId: number): Booking[];
  markCancelled(id: number, cancelledAt: string): void;
  countConfirmedForEvent(eventId: number): number;
}

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price_cents: number;
  booked_at: string;
  status: BookingStatus;
  cancelled_at: string | null;
  event_code: string;
  event_name: string;
  event_category: string;
  venue: string;
  starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT b.*, e.code AS event_code, e.name AS event_name, e.category AS event_category, e.venue, e.starts_at
  FROM bookings b
  JOIN events e ON e.id = b.event_id`;

const toBooking = (row: BookingRow): Booking => ({
  id: row.id,
  userId: row.user_id,
  eventId: row.event_id,
  eventCode: row.event_code,
  eventName: row.event_name,
  eventCategory: row.event_category,
  venue: row.venue,
  startsAt: row.starts_at,
  tickets: row.tickets,
  totalPrice: fromCents(row.total_price_cents),
  bookedAt: row.booked_at,
  status: row.status,
  cancelledAt: row.cancelled_at,
});

export class SqliteBookingRepository implements BookingRepository {
  constructor(private readonly db: Db) {}

  insert(booking: NewBooking): Booking {
    const result = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price_cents, booked_at, status)
         VALUES (@userId, @eventId, @tickets, @totalPriceCents, @bookedAt, 'confirmed')`,
      )
      .run(booking);
    return this.findById(Number(result.lastInsertRowid)) as Booking;
  }

  findById(id: number): Booking | undefined {
    const row = this.db.prepare(`${SELECT_WITH_EVENT} WHERE b.id = ?`).get(id) as
      | BookingRow
      | undefined;
    return row && toBooking(row);
  }

  listByUser(userId: number): Booking[] {
    const rows = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as BookingRow[];
    return rows.map(toBooking);
  }

  markCancelled(id: number, cancelledAt: string): void {
    this.db
      .prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?")
      .run(cancelledAt, id);
  }

  countConfirmedForEvent(eventId: number): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS n FROM bookings WHERE event_id = ? AND status = 'confirmed'")
      .get(eventId) as { n: number };
    return row.n;
  }
}
