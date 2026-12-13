import type { Booking, TicketEvent, User } from '../api/types';

export const NOW = new Date('2030-01-01T10:00:00.000Z');

export const makeEvent = (overrides: Partial<TicketEvent> = {}): TicketEvent => ({
  id: 1,
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2030-06-01T18:00:00.000Z',
  price: 1499,
  seatsAvailable: 100,
  ...overrides,
});

export const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 7,
  userId: 2,
  eventId: 1,
  eventCode: 'ROCK-1',
  eventName: 'Rock Night',
  eventCategory: 'concert',
  venue: 'City Arena',
  startsAt: '2030-06-01T18:00:00.000Z',
  tickets: 2,
  totalPrice: 2998,
  bookedAt: '2030-01-01T10:00:00.000Z',
  status: 'confirmed',
  cancelledAt: null,
  cancellable: true,
  ...overrides,
});

export const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 2,
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'user',
  ...overrides,
});
