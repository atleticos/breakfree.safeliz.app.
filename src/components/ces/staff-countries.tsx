import { useState } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { countries, countryName } from './community-data';

export const myCountriesOptions = () => queryOptions({
  queryKey: ['staff', 'my-countries'],
  queryFn: async () => {
    const [{ data: all }, { data: list }, { data: own }] = await Promise.all([
      supabase.rpc('ces_sees_all'),
      supabase.rpc('ces_my_countries'),
      supabase.auth.getUser().then(async ({ data }) => data.user ? supabase.from('staff_countries').select('country').eq('user_id', data.user.id) : { data: [] }),
    ]);
    return { all: !!all, countries: (list ?? []) as string[], editable: (own ?? []).map((r: { country: string }) => r.country) };
  },
});

export function StaffCountries() {
  const { t, settings } = useAccountSettings();
  const qc = useQueryClient();
  const { data } = useQuery(myCountriesOptions());
  const [pick, setPick] = useState('');
  if (!data) return null;
  const refresh = () => qc.invalidateQueries({ queryKey: ['staff', 'my-countries'] });
  const add = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user || !pick) return;
    const { error } = await supabase.from('staff_countries').insert({ user_id: u.user.id, country: pick });
    if (error && error.code !== '23505') toast.error(t('No se pudo añadir el país.')); else { setPick(''); await refresh(); }
  };
  const remove = async (c: string) => {
    const { error } = await supabase.from('staff_countries').delete().eq('country', c);
    if (error) toast.error(t('No se pudo quitar el país.')); else await refresh();
  };
  return <section className="grid gap-3 rounded-3xl border border-border p-4">
    <h2 className="text-lg font-bold">{t('Mis países')}</h2>
    <p className="text-sm text-muted-foreground">{t('Elige los países donde trabajas. Solo podrás crear productos para estos países.')}</p>
    <div className="flex flex-wrap gap-2">{data.countries.length ? data.countries.map(c => <span key={c} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-sm">{countryName(c, settings.language)}{data.editable.includes(c) && <button type="button" aria-label={t('Quitar')} onClick={() => void remove(c)}><X size={14} /></button>}</span>) : <p className="text-sm">{t('Todavía no has elegido ningún país.')}</p>}</div>
    <div className="flex flex-wrap gap-2">
      <select className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-sm" value={pick} onChange={e => setPick(e.target.value)} aria-label={t('Añadir país')}><option value="">{t('Añadir país')}…</option>{countries.filter(c => !data.countries.includes(c)).map(c => <option key={c} value={c}>{countryName(c, settings.language)}</option>)}</select>
      <Button type="button" variant="outline" disabled={!pick} onClick={() => void add()}>{t('Añadir')}</Button>
    </div>
  </section>;
}
