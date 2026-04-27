import { afterEach, describe, expect, it, vi } from 'vitest';
import { usersApi } from './users-api';

const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  });
}

describe('usersApi.listOwnerOptions', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads owner options from GET /users', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse([
        {
          id: ownerId,
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        },
      ]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await usersApi.listOwnerOptions({ search: 'Ada', limit: 10 });
    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));

    expect(requestUrl.pathname).toBe('/users');
    expect(requestUrl.searchParams.get('search')).toBe('Ada');
    expect(requestUrl.searchParams.get('limit')).toBe('10');
    expect(result).toEqual([
      {
        id: ownerId,
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      },
    ]);
  });
});
