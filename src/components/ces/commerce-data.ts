import { queryOptions } from '@tanstack/react-query';
import { myReferral, readCatalog, referralDashboard } from '@/lib/commerce.functions';
export const catalogOptions=()=>queryOptions({queryKey:['commerce','catalog'],queryFn:()=>readCatalog(),staleTime:30000});
export const referralOptions=()=>queryOptions({queryKey:['commerce','referral'],queryFn:()=>myReferral(),staleTime:30000});
export const referralDashboardOptions=()=>queryOptions({queryKey:['commerce','dashboard'],queryFn:()=>referralDashboard(),staleTime:30000});