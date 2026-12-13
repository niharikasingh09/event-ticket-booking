import { RequestHandler, Router } from 'express';
import { authOf } from '../middleware/authenticate';
import type { BookingService } from '../services/bookingService';
import { idParamSchema } from '../validation/eventSchemas';
import { parse } from '../validation/validate';

/** Booking endpoints. Mounted at `/api` because they span `/events/:id/book` and `/bookings/...`. */
export function bookingRoutes(bookings: BookingService, requireLogin: RequestHandler) {
  const router = Router();

  router.post('/events/:id/book', requireLogin, (req, res) => {
    const eventId = parse(idParamSchema, req.params.id);
    const booking = bookings.book(authOf(res).userId, eventId, req.body?.tickets);
    res.status(201).json(booking);
  });

  router.get('/bookings/me', requireLogin, (_req, res) => {
    res.json(bookings.listForUser(authOf(res).userId));
  });

  router.post('/bookings/:id/cancel', requireLogin, (req, res) => {
    const bookingId = parse(idParamSchema, req.params.id);
    res.json(bookings.cancel(authOf(res).userId, bookingId));
  });

  return router;
}
