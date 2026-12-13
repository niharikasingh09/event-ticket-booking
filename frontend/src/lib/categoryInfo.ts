import { titleCase } from './categoryTheme';

/** Display order for category menus and tiles. */
export const CATEGORY_ORDER = ['concert', 'comedy', 'sports', 'theatre', 'conference', 'festival', 'workshop'];

const LABELS: Record<string, string> = {
  concert: 'Concerts',
  comedy: 'Comedy',
  sports: 'Sports',
  theatre: 'Theatre',
  conference: 'Conferences',
  festival: 'Festivals',
  workshop: 'Workshops',
};

const BLURBS: Record<string, string> = {
  concert: 'A live music night, from film songs and Sufi to jazz and fusion. Doors usually open an hour before the show, so arrive early for a good spot.',
  comedy: 'An evening of stand-up and sketches. Seating is first come, first served inside the hall, so it pays to arrive a little early.',
  sports: 'Live action from the stands. Bring your team colours; gates tend to get busy close to the start, so plan your arrival.',
  theatre: 'A live stage performance. The show begins on time and latecomers may be seated only at a suitable break.',
  conference: 'A day of talks, panels and networking. Sessions run back to back, so check the start time and plan to arrive for registration.',
  festival: 'A day out with food, crafts, music and plenty to wander through. Entry is by ticket and you can come and go.',
  workshop: 'A hands-on session led by a practitioner. Places are limited so everyone gets time with the instructor.',
};

const normalise = (category: string) => category.trim().toLowerCase();

export const categoryLabel = (category: string): string => LABELS[normalise(category)] ?? titleCase(category);

export const categoryBlurb = (category: string): string =>
  BLURBS[normalise(category)] ?? 'A live event. Check the date, time and venue below, and arrive a little early.';
