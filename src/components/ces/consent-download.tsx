import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { consentPdf, type ConsentDoc } from '@/lib/evaluation-pdf';
import { CONSENT_TEXT } from '@/lib/evaluation-consent';
import type { Signature } from '@/lib/evaluation-model';
import { selfConsent } from '@/lib/self-consent';
import { fileSlug } from '@/lib/file-delivery';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { PdfButton } from './pdf-button';
import { SignaturePad } from './signature-pad';

/** The member's own authorizations (owner-scoped reads): signed with a consultant or on their own, each downloadable as a PDF. Members without one can sign here. */
export function ConsentDownload({ defaultName = '' }: { defaultName?: string }) {
  const { user } = useCES(); const { t } = useAccountSettings(); const qc = useQueryClient(); const key = ['my-consents', user?.id];
  const q = useQuery({ queryKey: key, enabled: !!user, queryFn: async (): Promise<(ConsentDoc & { id: string })[]> => {
    const [staff, own] = await Promise.all([
      supabase.from('evaluation_consents').select('id,signer_name,identity_number,consultant_name,consultant_phone,document_text,client_signature,consultant_signature,signed_at').eq('member_id', user!.id).order('signed_at', { ascending: false }).limit(20),
      supabase.from('member_consents').select('id,signer_name,identity_number,document_text,client_signature,signed_at').eq('member_id', user!.id).limit(1),
    ]);
    if (staff.error || own.error) throw new Error('consent');
    return [...(staff.data ?? []), ...(own.data ?? [])].sort((a, b) => b.signed_at.localeCompare(a.signed_at));
  } });
  if (q.isPending) return <p>{t('Cargando…')}</p>;
  if (q.isError) return <p role="alert">{t('No se pudo cargar tu consentimiento. Revisa tu conexión.')}</p>;
  if (!q.data.length) return <ConsentSign defaultName={defaultName} onSigned={() => qc.invalidateQueries({ queryKey: key })} />;
  return <div className="consent-downloads">{q.data.map(c => <div key={c.id}><p>{t('Firmado el')} {new Date(c.signed_at).toLocaleDateString()}</p><PdfButton variant="default" label={t('Descargar consentimiento')} filename={`consentimiento-${fileSlug(c.signer_name)}-${c.signed_at.slice(0, 10)}.pdf`} build={() => consentPdf(c)} /></div>)}</div>;
}

function ConsentSign({ defaultName, onSigned }: { defaultName: string; onSigned: () => Promise<void> }) {
  const { user } = useCES(); const { t } = useAccountSettings();
  const [name, setName] = useState(defaultName); const [identity, setIdentity] = useState(''); const [signature, setSignature] = useState<Signature>([]); const [accepted, setAccepted] = useState(false); const [hint, setHint] = useState('');
  const sign = useMutation({ mutationFn: async (row: Extract<ReturnType<typeof selfConsent>, { ok: true }>['row']) => {
    const { error } = await supabase.from('member_consents').insert({ ...row, member_id: user!.id });
    if (error && error.code !== '23505') throw new Error('sign');
  }, onSuccess: onSigned });
  function submit() {
    const r = selfConsent({ name, identity, signature, accepted });
    if (!r.ok) { setHint(r.error); return; }
    setHint(''); sign.mutate(r.row);
  }
  return <div className="consent-sign">
    <p>{t('Todavía no has firmado tu consentimiento. Léelo, fírmalo aquí y quedará guardado para ti y para tu consultor.')}</p>
    <label>{t('Nombre y apellidos')}<Input value={name} maxLength={200} autoComplete="name" onChange={e => setName(e.target.value)} /></label>
    <label>{t('DNI / NIE / Pasaporte')}<Input value={identity} maxLength={80} onChange={e => setIdentity(e.target.value)} /></label>
    <p className="consent-text">{CONSENT_TEXT}</p>
    <SignaturePad label={t('Tu firma')} value={signature} onChange={setSignature} />
    <label className="evaluation-accept"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />{t('He leído la autorización y firmo voluntariamente.')}</label>
    {hint && <p role="alert">{t(hint)}</p>}
    {sign.isError && <p role="alert">{t('No se pudo guardar tu firma. Revisa tu conexión e inténtalo de nuevo.')}</p>}
    <Button type="button" disabled={sign.isPending} onClick={submit}>{sign.isPending ? t('Guardando…') : t('Firmar y guardar')}</Button>
  </div>;
}
