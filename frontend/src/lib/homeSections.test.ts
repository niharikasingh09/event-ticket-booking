import { makeEvent } from '../test/fixtures';
import { countByCategory, nextUp, sellingFast, thisWeekend } from './homeSections';

// Local-time dates so the tests behave the same in any time zone. 2 Jan 2030 is a Wednesday.
const wed = new Date(2030, 0, 2, 10, 0);
const at = (day: number, hour = 19) => new Date(2030, 0, day, hour).toISOString();

describe('nextUp', () => {
  it('returns upcoming events soonest first and skips ones that have started', () => {
    const events = [
      makeEvent({ id: 1, startsAt: at(9) }),
      makeEvent({ id: 2, startsAt: at(3) }),
      makeEvent({ id: 3, startsAt: at(1) }), // already started
    ];

    expect(nextUp(events, wed, 8).map((e) => e.id)).toEqual([2, 1]);
  });

  it('honours the limit', () => {
    const events = [3, 4, 5, 6].map((d) => makeEvent({ id: d, startsAt: at(d) }));

    expect(nextUp(events, wed, 2).map((e) => e.id)).toEqual([3, 4]);
  });
});

describe('sellingFast', () => {
  it('lists upcoming events with few seats left, fewest first, ignoring sold-out ones', () => {
    const events = [
      makeEvent({ id: 1, seatsAvailable: 8, startsAt: at(5) }),
      makeEvent({ id: 2, seatsAvailable: 3, startsAt: at(6) }),
      makeEvent({ id: 3, seatsAvailable: 0, startsAt: at(6) }),
      makeEvent({ id: 4, seatsAvailable: 500, startsAt: at(6) }),
      makeEvent({ id: 5, seatsAvailable: 2, startsAt: at(1) }), // started
    ];

    expect(sellingFast(events, wed).map((e) => e.id)).toEqual([2, 1]);
  });
});

describe('thisWeekend', () => {
  it('keeps events on the coming Saturday and Sunday only', () => {
    const events = [
      makeEvent({ id: 1, startsAt: at(4) }), // Friday
      makeEvent({ id: 2, startsAt: at(5) }), // Saturday
      makeEvent({ id: 3, startsAt: at(6, 11) }), // Sunday
      makeEvent({ id: 4, startsAt: at(12) }), // the weekend after
    ];

    expect(thisWeekend(events, wed).map((e) => e.id)).toEqual([2, 3]);
  });

  it('on a Saturday morning still includes today and tomorrow, but not events already started', () => {
    const saturday = new Date(2030, 0, 5, 12, 0);
    const events = [
      makeEvent({ id: 1, startsAt: at(5, 9) }), // earlier today
      makeEvent({ id: 2, startsAt: at(5, 20) }),
      makeEvent({ id: 3, startsAt: at(6) }),
    ];

    expect(thisWeekend(events, saturday).map((e) => e.id)).toEqual([2, 3]);
  });
});

describe('countByCategory', () => {
  it('counts events per lower-cased category', () => {
    const events = [makeEvent({ category: 'Concert' }), makeEvent({ category: 'concert' }), makeEvent({ category: 'comedy' })];

    expect(countByCategory(events)).toEqual({ concert: 2, comedy: 1 });
  });
});
