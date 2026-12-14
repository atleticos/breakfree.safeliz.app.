import { queryOptions } from '@tanstack/react-query';
import { communityDirectory, readCommunityFeed as communityFeed, readTrainerMessages, readCommunityGroup } from './community-client';
async function cacheKey() { const { supabase } = await import('@/integrations/supabase/client'); const { data } = await supabase.auth.getSession(); const id = data.session?.user.id; return id ? `ces-community-directory:${id}` : null; }
async function loadDirectory() {
  const key = typeof window === 'undefined' ? null : await cacheKey().catch(() => null);
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { const result = await communityDirectory(); if (key) try { localStorage.setItem(key, JSON.stringify(result)); } catch { /* storage full */ } return result; }
    catch (error) { lastError = error; if (key) { const saved = localStorage.getItem(key); if (saved) return JSON.parse(saved) as Awaited<ReturnType<typeof communityDirectory>>; } await new Promise((r) => setTimeout(r, 600 * (attempt + 1))); }
  }
  throw lastError;
}
export const directoryOptions = () => queryOptions({ queryKey: ['community', 'directory'], queryFn: loadDirectory, staleTime: 60000, gcTime: 30 * 60000 });
export const feedOptions = (country: string | null, before?: string, trainerId?: string) => queryOptions({ queryKey: ['community', 'feed', country, before, trainerId], queryFn: () => communityFeed({ data: { country, before, trainerId } }), staleTime: 10000 });
export const messageOptions = (memberId: string, trainerId: string, before?: string) => queryOptions({ queryKey: ['community', 'messages', memberId, trainerId, before], queryFn: () => readTrainerMessages({ data: { memberId, trainerId, before } }), staleTime: 5000 });
export const countries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ').sort((a,b)=>countryName(a).localeCompare(countryName(b),'es'));
export function countryName(code: string, language: string = 'es') { return new Intl.DisplayNames([language], { type: 'region' }).of(code) ?? code; }
export const groupOptions = (key: string) => queryOptions({ queryKey: ['community', 'group', key], queryFn: () => readCommunityGroup({ data: { key } }), staleTime: 300000 });
