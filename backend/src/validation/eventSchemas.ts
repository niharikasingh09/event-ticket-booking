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

/** Treats empty or whitespace-only query values (as sent by blank form inputs) as "not supplied". */
const blankToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A search boundary: either a full ISO timestamp or a calendar day (UTC).
 * A bare day expands to its start (for `from`) or its last millisecond (for `to`).
 */
const dateBoundary = (edge: 'start' | 'end') =>
  z.preprocess(
    blankToUndefined,
    z
      .string()
      .refine(
        (value) => !Number.isNaN(Date.parse(value)) && (DATE_ONLY.test(value) || /T/.test(value)),
        'Enter a date (YYYY-MM-DD) or an ISO timestamp',
      )
      .transform((value) =>
        DATE_ONLY.test(value)
          ? `${value}${edge === 'start' ? 'T00:00:00.000Z' : 'T23:59:59.999Z'}`
          : new Date(value).toISOString(),
      )
      .optional(),
  );

const optionalText = z.preprocess(blankToUndefined, z.string().trim().max(150).optional());

const optionalPrice = z.preprocess(
  blankToUndefined,
  z.coerce.number({ error: 'Price must be a number' }).min(0, 'Price cannot be negative').optional(),
);

export const searchEventsSchema = z
  .object({
    name: optionalText,
    venue: optionalText,
    category: optionalText,
    dateFrom: dateBoundary('start'),
    dateTo: dateBoundary('end'),
    minPrice: optionalPrice,
    maxPrice: optionalPrice,
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => q.dateFrom === undefined || q.dateTo === undefined || q.dateFrom <= q.dateTo, {
    message: 'dateFrom cannot be after dateTo',
    path: ['dateFrom'],
  })
  .transform(({ dateFrom, dateTo, ...rest }) => ({ ...rest, startsFrom: dateFrom, startsTo: dateTo }));
