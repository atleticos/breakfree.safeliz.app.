import { queryOptions } from '@tanstack/react-query';
import { getPublicSupportContact } from '@/lib/public-support.functions';

export const publicSupportOptions = () => queryOptions({
  queryKey: ['public-support-contact'],
  queryFn: () => getPublicSupportContact(),
  staleTime: 0,
});