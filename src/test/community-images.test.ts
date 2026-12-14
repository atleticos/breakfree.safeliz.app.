import { describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
const signed = vi.hoisted(() => vi.fn(async () => ({ data: { signedUrl: 'https://example.test/private-image' }, error: null })));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { storage: { from: () => ({ createSignedUrl: signed }) } } }));
vi.mock('@/components/ces/provider', () => ({ useCES: () => ({ user: null }) }));
import { communityImageOptions } from '@/components/ces/community-images';

describe('community media reuse', () => {
  it('deduplicates a group avatar signature across list and detail', async () => {
    signed.mockClear();
    const client = new QueryClient();
    const options = communityImageOptions('owner-a', 'group/avatar.jpg');
    await Promise.all([client.fetchQuery(options), client.fetchQuery(options)]);
    await client.fetchQuery(options);
    expect(signed).toHaveBeenCalledTimes(1);
    expect(signed).toHaveBeenCalledWith('group/avatar.jpg', 3600);
    client.clear();
  });
  it('does not reuse another account or changed image signature', async () => {
    signed.mockClear();
    const client = new QueryClient();
    await client.fetchQuery(communityImageOptions('owner-a', 'group/avatar.jpg'));
    await client.fetchQuery(communityImageOptions('owner-b', 'group/avatar.jpg'));
    await client.fetchQuery(communityImageOptions('owner-b', 'group/new.jpg'));
    expect(signed).toHaveBeenCalledTimes(3);
    client.clear();
  });
});