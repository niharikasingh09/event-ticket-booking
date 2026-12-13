import { tokenStorage, SESSION_EXPIRED_EVENT } from '../auth/tokenStorage';
import { createApiClient } from './client';
import type { AuthResponse, Booking, EventFilters, EventInput, TicketEvent, User } from './types';

const client = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? '',
  getToken: tokenStorage.get,
  onUnauthorized: () => window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT)),
});

const { request } = client;

/** Typed wrappers around every endpoint the UI uses. */
export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body: { name, email, password } }),
  me: () => request<{ user: User }>('/api/auth/me'),

  getEvent: (id: number) => request<TicketEvent>(`/api/events/${id}`),
  listEvents: () => request<TicketEvent[]>('/api/events'),
  searchEvents: (filters: EventFilters) =>
    request<TicketEvent[]>('/api/events/search', { query: { ...filters } }),
  createEvent: (input: EventInput) => request<TicketEvent>('/api/events', { method: 'POST', body: input }),
  updateEvent: (id: number, input: Partial<EventInput>) =>
    request<TicketEvent>(`/api/events/${id}`, { method: 'PUT', body: input }),
  deleteEvent: (id: number) => request<void>(`/api/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) =>
    request<TicketEvent>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats } }),

  bookEvent: (id: number, tickets: number) =>
    request<Booking>(`/api/events/${id}/book`, { method: 'POST', body: { tickets } }),
  myBookings: () => request<Booking[]>('/api/bookings/me'),
  cancelBooking: (id: number) => request<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' }),
};
