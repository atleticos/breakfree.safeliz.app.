import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCES } from './provider';

// Reuse short-lived links only within the current account's query cache.
export const communityImageOptions = (owner: string | undefined, path: string | null | undefined) => queryOptions({
  queryKey: ['community-image', owner, path],
  enabled: Boolean(owner && path),
  staleTime: 50 * 60 * 1000,
  gcTime: 55 * 60 * 1000,
  refetchInterval: 50 * 60 * 1000,
  queryFn: async () => {
    if (!owner || !path) return '';
    const { data, error } = await supabase.storage.from('community-images').createSignedUrl(path, 3600);
    if (error) throw error;
    return data?.signedUrl ?? '';
  },
});

export function useCommunityImage(path?: string | null) {
  const { user } = useCES();
  const { data } = useQuery(communityImageOptions(user?.id, path));
  return data ?? '';
}