import { z } from 'zod';

const MAX_SEATS = 1_000_000;

/** True when a price has at most two decimal places (tolerating float noise like 19.99 * 100). */
const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

const eventFields = {
  code: z.string().trim().min(1, 'Event code is required').max(40),
  name: z.string().trim().min(1, 'Name is required').max(150),
  venue: z.string().trim().min(1, 'Venue is required').max(150),
  category: z
    .string()
    .trim()
    .min(1, 'Category is required')
    .max(50)
    .transform((value) => value.toLowerCase()),
  startsAt: z.iso
    .datetime({ offset: true, error: 'Enter a valid ISO date and time, e.g. 2030-06-01T18:00:00Z' })
    .transform((value) => new Date(value).toISOString()),
  price: z
    .number({ error: 'Price must be a number' })
    .min(0, 'Price cannot be negative')
    .max(1_000_000)
    .refine(hasAtMostTwoDecimals, 'Price can have at most 2 decimal places'),
  seatsAvailable: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(0, 'Seats cannot be negative')
    .max(MAX_SEATS),
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, 'Provide at least one field to update');

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(1, 'Add at least 1 seat')
    .max(MAX_SEATS),
});

/** A positive integer path parameter such as `:id`. */
export const idParamSchema = z.coerce
  .number({ error: 'Id must be a number' })
  .int('Id must be a whole number')
  .positive('Id must be positive');
