import { RequestHandler, Router } from 'express';
import type { EventService } from '../services/eventService';
import {
  addSeatsSchema,
  createEventSchema,
  idParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validation/eventSchemas';
import { parse } from '../validation/validate';

export function eventRoutes(
  events: EventService,
  requireLogin: RequestHandler,
  requireAdmin: RequestHandler,
) {
  const router = Router();
  // Login is applied per route (not router.use) so other routers can share the /api/events prefix.

  router.get('/', requireLogin, (_req, res) => {
    res.json(events.listUpcoming());
  });

  // Registered before '/:id' routes so "search" is never read as an id.
  router.get('/search', requireLogin, (req, res) => {
    res.json(events.search(parse(searchEventsSchema, req.query)));
  });

  router.get('/:id', requireLogin, (req, res) => {
    res.json(events.getById(parse(idParamSchema, req.params.id)));
  });

  router.post('/', requireLogin, requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(createEventSchema, req.body)));
  });

  router.put('/:id', requireLogin, requireAdmin, (req, res) => {
    const id = parse(idParamSchema, req.params.id);
    res.json(events.update(id, parse(updateEventSchema, req.body)));
  });

  router.delete('/:id', requireLogin, requireAdmin, (req, res) => {
    events.delete(parse(idParamSchema, req.params.id));
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireLogin, requireAdmin, (req, res) => {
    const id = parse(idParamSchema, req.params.id);
    res.json(events.addSeats(id, parse(addSeatsSchema, req.body).seats));
  });

  return router;
}
