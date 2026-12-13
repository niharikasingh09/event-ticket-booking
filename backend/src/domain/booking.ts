export type BookingStatus = 'confirmed' | 'cancelled';

/** A booking together with the event details needed to display it. */
export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  eventCode: string;
  eventName: string;
  eventCategory: string;
  venue: string;
  startsAt: string;
  tickets: number;
  /** Ticket price at the time of booking multiplied by `tickets`. */
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  cancelledAt: string | null;
}

/** What the API returns: the stored booking plus whether it can still be cancelled right now. */
export interface BookingView extends Booking {
  cancellable: boolean;
}
