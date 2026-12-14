import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { getConsultantInfo, updateConsultantInfo } from '@/lib/consultant-editor.functions';
import { useAccountSettings } from './account-settings';
import { countries, countryName } from './community-data';

export function ConsultantEditor({ consultantId, name, onClose }: { consultantId: string; name: string; onClose: () => void }) {
  const { t, settings } = useAccountSettings();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['control', 'consultant', consultantId], queryFn: () => getConsultantInfo({ data: { consultantId } }) });
  const [form, setForm] = useState<{ name: string; lastName: string; email: string; phone: string; country: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (query.data) setForm({ ...query.data, password: '' }); }, [query.data]);
  useEffect(() => { if (query.error) toast.error(t((query.error as Error).message)); }, [query.error, t]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy(true);
    try {
      await updateConsultantInfo({ data: { consultantId, ...form } });
      await Promise.all([
        client.invalidateQueries({ queryKey: ['control'] }),
        client.invalidateQueries({ queryKey: ['community', 'directory'] }),
      ]);
      toast.success(t('Guardado.'));
      onClose();
    } catch (error) {
      toast.error(t(error instanceof Error ? error.message : 'No se pudo guardar.'));
    } finally {
      setBusy(false);
    }
  }

  const field = (key: 'name' | 'lastName' | 'email' | 'phone' | 'password', label: string, type = 'text') => form && <label className="grid gap-1 text-sm">
    {t(label)}
    <Input type={type} value={form[key]} required={key === 'name' || key === 'email'} maxLength={key === 'password' ? 72 : key === 'email' ? 255 : key === 'phone' ? 30 : 100}
      autoComplete={key === 'password' ? 'new-password' : undefined}
      placeholder={key === 'password' ? t('Déjala vacía para no cambiarla') : undefined}
      onChange={event => setForm({ ...form, [key]: event.target.value })} />
  </label>;

  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="coach-client-details max-h-[90vh] overflow-y-auto">
      <DialogTitle>{t('Editar datos y acceso')}</DialogTitle>
      <DialogDescription>{name}</DialogDescription>
      {!form ? <p>{t('Cargando…')}</p> : <form className="grid gap-3" onSubmit={event => void save(event)}>
        {field('name', 'Nombre')}
        {field('lastName', 'Apellido')}
        {field('email', 'Email', 'email')}
        {field('phone', 'WhatsApp', 'tel')}
        <label className="grid gap-1 text-sm">{t('País')}
          <select disabled={!query.data?.canChangeCountry} className="h-10 rounded-full border border-input bg-background px-4 text-sm" value={form.country} onChange={event => setForm({ ...form, country: event.target.value })}>
            <option value="">—</option>
            {countries.map(country => <option key={country} value={country}>{countryName(country, settings.language)}</option>)}
          </select>
        </label>
        {field('password', 'Nueva contraseña', 'password')}
        <Button type="submit" disabled={busy}>{t(busy ? 'Guardando…' : 'Guardar cambios')}</Button>
      </form>}
    </DialogContent>
  </Dialog>;
}
