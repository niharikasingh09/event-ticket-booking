import type { NewEvent } from '../domain/event';

/** IST is UTC+5:30 all year (India does not observe daylight saving). */
const IST_OFFSET_MINUTES = 330;

export interface DemoEventTemplate extends Omit<NewEvent, 'startsAt'> {
  /** Days from "now" (counted in IST calendar days). */
  inDays: number;
  /** Local start time in IST, 24-hour clock. */
  istHour: number;
  istMinute?: number;
}

/**
 * Sample catalogue: fictional events at real Indian venues, priced in rupees.
 * Codes follow CITY-CATEGORY-NUMBER so they read like real inventory codes.
 */
export const DEMO_EVENTS: DemoEventTemplate[] = [
  { code: 'MUM-CON-101', name: 'Bollywood Unplugged Live', venue: 'NCPA Tata Theatre, Mumbai', category: 'concert', price: 1499, seatsAvailable: 600, inDays: 6, istHour: 19, istMinute: 30 },
  { code: 'DEL-CON-102', name: 'Sufi Nights: An Evening of Qawwali', venue: 'India Habitat Centre, New Delhi', category: 'concert', price: 999, seatsAvailable: 350, inDays: 9, istHour: 19 },
  { code: 'BLR-CON-103', name: 'Carnatic Fusion Collective', venue: 'Chowdiah Memorial Hall, Bengaluru', category: 'concert', price: 750, seatsAvailable: 800, inDays: 13, istHour: 18, istMinute: 30 },
  { code: 'KOL-CON-104', name: 'Kolkata Jazz Weekend', venue: 'Science City Auditorium, Kolkata', category: 'concert', price: 1100, seatsAvailable: 400, inDays: 18, istHour: 18 },
  { code: 'PUN-COM-201', name: 'Stand-Up Saturday: Desi Comedy Night', venue: 'Phoenix Marketcity Auditorium, Pune', category: 'comedy', price: 599, seatsAvailable: 220, inDays: 4, istHour: 20 },
  { code: 'MUM-COM-202', name: 'The Great Indian Laughter Show', venue: 'Shanmukhananda Hall, Mumbai', category: 'comedy', price: 899, seatsAvailable: 9, inDays: 11, istHour: 20, istMinute: 30 },
  { code: 'JAI-SPT-301', name: 'Kabaddi Premier Night: Jaipur vs Patna', venue: 'Sawai Mansingh Stadium, Jaipur', category: 'sports', price: 350, seatsAvailable: 3000, inDays: 10, istHour: 19 },
  { code: 'HYD-SPT-302', name: 'Hyderabad 10K Charity Run', venue: 'Necklace Road, Hyderabad', category: 'sports', price: 500, seatsAvailable: 0, inDays: 16, istHour: 5, istMinute: 30 },
  { code: 'CHE-SPT-303', name: 'City Cricket Cup Final', venue: 'M. A. Chidambaram Stadium, Chennai', category: 'sports', price: 1200, seatsAvailable: 1800, inDays: 22, istHour: 14 },
  { code: 'BLR-CNF-401', name: 'India Tech Summit 2027', venue: 'Bangalore International Exhibition Centre, Bengaluru', category: 'conference', price: 4999, seatsAvailable: 1200, inDays: 28, istHour: 9, istMinute: 30 },
  { code: 'HYD-CNF-402', name: 'Founders & Funders Meet', venue: 'HITEX Exhibition Centre, Hyderabad', category: 'conference', price: 1999, seatsAvailable: 300, inDays: 20, istHour: 10 },
  { code: 'MUM-THR-501', name: 'Nautanki Nights: Folk Theatre', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', price: 450, seatsAvailable: 120, inDays: 7, istHour: 20 },
  { code: 'DEL-THR-502', name: 'Hamlet in Hindi', venue: 'Kamani Auditorium, New Delhi', category: 'theatre', price: 500, seatsAvailable: 150, inDays: 3, istHour: 19, istMinute: 30 },
  { code: 'DEL-FST-601', name: 'Winter Food & Craft Mela', venue: 'Dilli Haat INA, New Delhi', category: 'festival', price: 150, seatsAvailable: 5000, inDays: 25, istHour: 12 },
  { code: 'JAI-WRK-701', name: 'Blue Pottery Workshop', venue: 'Jawahar Kala Kendra, Jaipur', category: 'workshop', price: 1800, seatsAvailable: 8, inDays: 8, istHour: 11 },
];

/** The UTC instant at which `istHour:istMinute` IST occurs `inDays` IST-calendar-days from `now`. */
export function istStart(now: Date, template: Pick<DemoEventTemplate, 'inDays' | 'istHour' | 'istMinute'>): string {
  // Shift into IST so the calendar date we read is the Indian date, then build the target and shift back.
  const istNow = new Date(now.getTime() + IST_OFFSET_MINUTES * 60_000);
  const targetUtcMs = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate() + template.inDays,
    template.istHour,
    template.istMinute ?? 0,
  );
  return new Date(targetUtcMs - IST_OFFSET_MINUTES * 60_000).toISOString();
}

