import { useEffect, useState } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { directoryOptions } from './community-data';
import { normalizeSupportPhone, supportWhatsappUrl } from './support-contact-utils';

export const supportContactOptions = () => queryOptions({
  queryKey: ['technical-support-contact'],
  queryFn: async () => {
    const { data, error } = await supabase.from('technical_support_contact').select('whatsapp').eq('id', true).maybeSingle();
    if (error) throw error;
    return data?.whatsapp ?? '';
  },
  staleTime: 0,
});

export function SupportContact({ editable = false }: { editable?: boolean }) {
  const { t } = useAccountSettings();
  const { role } = useCES();
  const myDir = useQuery({ ...directoryOptions(), enabled: editable });
  const position = role === 'admin' ? 'gerente' : myDir.data?.position;
  const contact = useQuery(supportContactOptions());
  const client = useQueryClient();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { if (contact.data !== undefined) setPhone(contact.data); }, [contact.data]);
  const href = supportWhatsappUrl(contact.data ?? '', t('Hola, necesito ayuda técnica con la app Break Free.'));
  const canEdit = editable && (position === 'gerente' || position === 'administrador');
  async function save() {
    setBusy(true); setMessage('');
    try {
      const whatsapp = normalizeSupportPhone(phone);
      const { error } = await supabase.from('technical_support_contact').upsert({ id: true, whatsapp, updated_at: new Date().toISOString() });
      if (error) throw error;
      await client.invalidateQueries({ queryKey: ['technical-support-contact'] });
      setMessage(t('Contacto de soporte guardado.'));
    } catch (error) {
      setMessage(t(error instanceof Error && error.message === 'Introduce un número válido con prefijo internacional.' ? error.message : 'No se pudo guardar el contacto de soporte.'));
    } finally { setBusy(false); }
  }
  return <section className="detail-panel mb-6">
    <h2 className="flex items-center gap-2"><MessageCircle size={22} />{t('Atención técnica por WhatsApp')}</h2>
    <p>{t('Contacta con atención al cliente para resolver problemas técnicos de la app.')}</p>
    {contact.isPending ? <p role="status">{t('Cargando…')}</p> : contact.isError ? <div role="alert"><p>{t('No se pudo cargar el contacto de soporte.')}</p><Button variant="outline" onClick={() => void contact.refetch()}>{t('Reintentar')}</Button></div> : href ? <div className="flex flex-wrap items-center gap-3"><Button asChild><a href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{t('Contactar por WhatsApp')}</a></Button><span>{contact.data}</span></div> : <p role="status">{t('WhatsApp aún no disponible. Puedes enviar un reporte al equipo técnico.')}</p>}
    {canEdit && !contact.isPending && !contact.isError && <form className="form-stack mt-5 flex flex-col items-start gap-3" onSubmit={event => { event.preventDefault(); void save(); }}>
      <label>{t('Número de WhatsApp de soporte')}<input type="tel" autoComplete="tel" maxLength={30} placeholder="+34 …" value={phone} onChange={event => { setPhone(event.target.value); setMessage(''); }} /></label>
      <small className="block w-full">{t('Incluye el prefijo internacional. Deja vacío para retirar el contacto.')}</small>
      <Button type="submit" disabled={busy}><Save size={17} />{t(busy ? 'Guardando…' : 'Guardar contacto')}</Button>
      {message && <p role="status">{message}</p>}
    </form>}
  </section>;
}