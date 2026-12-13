import { makeEvent, NOW } from '../test/fixtures';
import { getAvailability } from './eventStatus';

describe('getAvailability', () => {
  it('lets people book an upcoming event with plenty of seats', () => {
    const result = getAvailability(makeEvent({ seatsAvailable: 100 }), NOW);

    expect(result).toMatchObject({ state: 'available', canBook: true });
  });

  it('warns when only a few seats remain', () => {
    const result = getAvailability(makeEvent({ seatsAvailable: 4 }), NOW);

    expect(result).toMatchObject({ state: 'few-left', canBook: true, label: 'Only 4 left' });
  });

  it('uses singular wording for the last seat', () => {
    expect(getAvailability(makeEvent({ seatsAvailable: 1 }), NOW).label).toBe('Only 1 left');
  });

  it('blocks booking when sold out', () => {
    const result = getAvailability(makeEvent({ seatsAvailable: 0 }), NOW);

    expect(result).toMatchObject({ state: 'sold-out', canBook: false, label: 'Sold out' });
  });

  it('blocks booking once the event has started, even with seats left', () => {
    const result = getAvailability(makeEvent({ startsAt: '2030-01-01T10:00:00.000Z' }), NOW);

    expect(result).toMatchObject({ state: 'started', canBook: false });
  });

  it('reports "started" ahead of "sold out" for a past, full event', () => {
    const result = getAvailability(
      makeEvent({ startsAt: '2029-01-01T10:00:00.000Z', seatsAvailable: 0 }),
      NOW,
    );

    expect(result.state).toBe('started');
  });
});
