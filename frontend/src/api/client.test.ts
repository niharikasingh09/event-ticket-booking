import { ApiError, createApiClient } from './client';

const jsonResponse = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

function setup(response: Response | Error, token: string | null = 'tok') {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  const onUnauthorized = vi.fn();
  const client = createApiClient({
    baseUrl: 'http://api.test',
    getToken: () => token,
    onUnauthorized,
    fetchImpl: fetchMock as unknown as typeof fetch,
  });
  return { client, fetchMock, onUnauthorized };
}

const lastCall = (fetchMock: ReturnType<typeof vi.fn>) => {
  const [url, init] = fetchMock.mock.calls.at(-1) as unknown as [string, RequestInit];
  return { url, init, headers: init.headers as Record<string, string> };
};

describe('createApiClient', () => {
  it('sends the bearer token and a JSON body', async () => {
    const { client, fetchMock } = setup(jsonResponse(201, { ok: true }));

    const result = await client.request('/api/things', { method: 'POST', body: { a: 1 } });

    const { url, init, headers } = lastCall(fetchMock);
    expect(result).toEqual({ ok: true });
    expect(url).toBe('http://api.test/api/things');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"a":1}');
    expect(headers.Authorization).toBe('Bearer tok');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it('omits the Authorization header when signed out', async () => {
    const { client, fetchMock } = setup(jsonResponse(200, []), null);

    await client.request('/api/events');

    expect(lastCall(fetchMock).headers.Authorization).toBeUndefined();
  });

  it('builds a query string and skips blank values', async () => {
    const { client, fetchMock } = setup(jsonResponse(200, []));

    await client.request('/api/events/search', { query: { name: 'rock', venue: '', minPrice: undefined, category: 'a b' } });

    expect(lastCall(fetchMock).url).toBe('http://api.test/api/events/search?name=rock&category=a+b');
  });

  it('returns undefined for 204 No Content', async () => {
    const { client } = setup(new Response(null, { status: 204 }));

    await expect(client.request('/api/events/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws an ApiError carrying the server message, code and field details', async () => {
    const details = [{ field: 'email', message: 'Enter a valid email address' }];
    const { client } = setup(
      jsonResponse(400, { error: { code: 'VALIDATION_ERROR', message: 'The request contains invalid data', details } }),
    );

    const error = (await client.request('/api/auth/register', { method: 'POST', body: {} }).catch((e) => e)) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', details, message: 'The request contains invalid data' });
  });

  it('signs the user out when an authenticated request returns 401', async () => {
    const { client, onUnauthorized } = setup(jsonResponse(401, { error: { code: 'UNAUTHENTICATED', message: 'Invalid or expired token' } }));

    await client.request('/api/events').catch(() => undefined);

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not sign out on a 401 from a request that carried no token (e.g. wrong password)', async () => {
    const { client, onUnauthorized } = setup(jsonResponse(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password' } }), null);

    await client.request('/api/auth/login', { method: 'POST', body: {} }).catch(() => undefined);

    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('explains when the server cannot be reached', async () => {
    const { client } = setup(new TypeError('fetch failed'));

    const error = (await client.request('/api/events').catch((e) => e)) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/reach the server/i);
  });
});
