import { RequestHandler, Router } from 'express';
import type { EventService } from '../services/eventService';
import {
  addSeatsSchema,
  createEventSchema,
  idParamSchema,
  updateEventSchema,
} from '../validation/eventSchemas';
import { parse } from '../validation/validate';

export function eventRoutes(
  events: EventService,
  requireLogin: RequestHandler,
  requireAdmin: RequestHandler,
) {
  const router = Router();
  router.use(requireLogin);

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(createEventSchema, req.body)));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const id = parse(idParamSchema, req.params.id);
    res.json(events.update(id, parse(updateEventSchema, req.body)));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parse(idParamSchema, req.params.id));
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const id = parse(idParamSchema, req.params.id);
    res.json(events.addSeats(id, parse(addSeatsSchema, req.body).seats));
  });

  return router;
}
